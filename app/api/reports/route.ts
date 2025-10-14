import { type NextRequest, NextResponse } from "next/server"
import { validateReportData, generateReportId, sanitizeInput } from "@/lib/validation"
import { validateReportUpdate, sanitizeUpdateInput } from "@/lib/validation-update"
import { handleApiError, ValidationError, NotFoundError, logError } from "@/lib/error-handler"
import { createReport, getAllReports, getReportById, updateReport, deleteReport } from "@/lib/database/reports"
import { createEditRecord } from "@/lib/database/edits"
import type { Report } from "@/lib/models/Report"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (id) {
      const report = await getReportById(id)
      if (!report) {
        throw new NotFoundError("Report")
      }
      return NextResponse.json(report)
    }

    const reports = await getAllReports()
    return NextResponse.json(reports)
  } catch (error) {
    logError(error, "GET /api/reports")
    const errorResponse = handleApiError(error)
    return NextResponse.json({ error: errorResponse.message }, { status: errorResponse.statusCode })
  }
}

export async function POST(request: NextRequest) {
  try {
    const rawData = await request.json()

    // Sanitize input data
    // add evidance array
    const sanitizedData = {
      ...rawData,
      title: sanitizeInput(rawData.title || ""),
      description: sanitizeInput(rawData.description || ""),
      location: rawData.location ? sanitizeInput(rawData.location) : undefined,
      name: rawData.name ? sanitizeInput(rawData.name) : undefined,
      class: rawData.class ? sanitizeInput(rawData.class) : undefined,
      contact: rawData.contact ? sanitizeInput(rawData.contact) : undefined,
      witnesses: rawData.witnesses ? sanitizeInput(rawData.witnesses) : undefined,
      previousReports: rawData.previousReports ? sanitizeInput(rawData.previousReports) : undefined,
      injuryDescription: rawData.injuryDescription ? sanitizeInput(rawData.injuryDescription) : undefined,
      evidenceFiles: rawData.evidenceFiles ? rawData.evidenceFiles : [],
    }

    // Validate report data
    const validation = validateReportData(sanitizedData)
    if (!validation.isValid) {
      throw new ValidationError("Validation failed", validation.errors)
    }

    // Generate ID if not provided
    const reportId = sanitizedData.id // || generateReportId()

    const existingReport = await getReportById(reportId)

    if (existingReport) {
      throw new ValidationError("Duplicate report ID", { id: "Report ID already exists" })
    }

    const reportData: Omit<Report, "_id" | "createdAt" | "updatedAt"> = {
      ...sanitizedData,
      id: reportId,
      date: sanitizedData.date || new Date().toISOString(),
      status: sanitizedData.status || "Menunggu",
      reporter: sanitizedData.anonymous ? "Anonim" : sanitizedData.name || "Unknown",
      response: sanitizedData.response || "",
    }

    const newReport = await createReport(reportData)

    console.log("[v0] New report created:", newReport.id)
    // Notify external webhook (non-blocking). Use GET with report id query param.
    try {
      const webhookUrl = `https://api.laporosis.xyz/api/whatsapp/?id=${encodeURIComponent(newReport.id)}`
      // Fire-and-forget with a timeout so webhook issues won't block the API
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 1000)

      fetch(webhookUrl, { method: "GET", signal: controller.signal, cache: "no-store" })
        .then((res) => {
          clearTimeout(timeout)
          console.log(`[WEBHOOK] Notified ${webhookUrl} status=${res.status}`)
        })
        .catch((err) => {
          clearTimeout(timeout)
          console.error(`[WEBHOOK] Failed to notify ${webhookUrl}:`, err)
        })
    } catch (err) {
      // Defensive: any unexpected error should be logged but not break report creation
      console.error("[WEBHOOK] Unexpected error while notifying webhook:", err)
    }
    return NextResponse.json({ success: true, id: newReport.id }, { status: 201 })
  } catch (error) {
    logError(error, "POST /api/reports")
    const errorResponse = handleApiError(error)
    return NextResponse.json(
      {
        error: errorResponse.message,
        ...(errorResponse.errors && { errors: errorResponse.errors }),
      },
      { status: errorResponse.statusCode },
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    
    if (!id) {
      throw new ValidationError("Missing report ID", { id: "Report ID is required" })
    }

    const rawUpdateData = await request.json()
    
    // Get existing report for audit trail
    const existingReport = await getReportById(id)
    if (!existingReport) {
      throw new NotFoundError("Report")
    }

    // Only sanitize and include fields that are actually provided in the request
    const sanitizedUpdateData: any = {}
    
    // Text fields that need sanitization - only process if they exist in the request
    const textFields = [
      'title', 'description', 'location', 'response', 'name', 'class', 
      'contact', 'witnesses', 'previousReports', 'injuryDescription'
    ]
    
    textFields.forEach(field => {
      if (rawUpdateData.hasOwnProperty(field) && rawUpdateData[field] !== undefined) {
        // Only sanitize if the field has a value, otherwise keep as is
        if (rawUpdateData[field] && typeof rawUpdateData[field] === 'string') {
          sanitizedUpdateData[field] = sanitizeUpdateInput(rawUpdateData[field])
        } else {
          sanitizedUpdateData[field] = rawUpdateData[field]
        }
      }
    })
    
    // Non-text fields that don't need sanitization - only include if provided
    const directFields = [
      'status', 'category', 'urgency', 'anonymous', 'hasInjuries', 
      'bullyingType', 'frequency', 'date'
    ]
    
    directFields.forEach(field => {
      if (rawUpdateData.hasOwnProperty(field) && rawUpdateData[field] !== undefined) {
        sanitizedUpdateData[field] = rawUpdateData[field]
      }
    })

    // Validate only the fields that are being updated
    const validation = validateReportUpdate(sanitizedUpdateData)
    
    if (!validation.isValid) {
      throw new ValidationError("Validation failed", validation.errors)
    }

    // Handle response updates (for admin responses)
    let updates: { date: string; message: string }[] = existingReport.updates ?? []

    if (sanitizedUpdateData.response && sanitizedUpdateData.response !== existingReport.response) {
      const newMessage = sanitizedUpdateData.response
      const isDuplicate = updates.some(u => u.message === newMessage)

      if (!isDuplicate) {
        updates.push({
          date: new Date().toISOString().split("T")[0],
          message: newMessage,
        })
        sanitizedUpdateData.updates = updates
      }
    }
    
    // Create audit trail record before making changes
    const changedFields = Object.keys(sanitizedUpdateData)
    
    try {
      await createEditRecord({
        reportId: id,
        editedBy: "admin", // TODO: get actual admin user ID from token
        editedAt: new Date(),
        beforeData: existingReport,
        afterData: { ...existingReport, ...sanitizedUpdateData },
        changedFields,
        action: "update"
      })
      console.log("[AUDIT] Edit record created for report:", id)
    } catch (auditError) {
      console.error("[AUDIT] Failed to create edit record:", auditError)
      // Continue with update even if audit fails
    }
    
    // Update the report with only the provided fields
    const updatedReport = await updateReport(id, sanitizedUpdateData)

    if (!updatedReport) {
      throw new NotFoundError("Report")
    }

    console.log("[v0] Report updated:", id, "Changed fields:", changedFields)
    return NextResponse.json({ success: true, report: updatedReport })
  } catch (error) {
    logError(error, "PUT /api/reports")
    const errorResponse = handleApiError(error)
    return NextResponse.json(
      {
        error: errorResponse.message,
        ...(errorResponse.errors && { errors: errorResponse.errors }),
      },
      { status: errorResponse.statusCode },
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      throw new ValidationError("Missing report ID", { id: "Report ID is required" })
    }

    const deleted = await deleteReport(id)

    if (!deleted) {
      throw new NotFoundError("Report")
    }

    console.log("[v0] Report deleted:", id)
    return NextResponse.json({ success: true })
  } catch (error) {
    logError(error, "DELETE /api/reports")
    const errorResponse = handleApiError(error)
    return NextResponse.json({ error: errorResponse.message }, { status: errorResponse.statusCode })
  }
}
