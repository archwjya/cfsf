import { type NextRequest, NextResponse } from "next/server"
import { validateReportData, generateReportId, sanitizeInput } from "@/lib/validation"
import { validateReportUpdate, sanitizeUpdateInput } from "@/lib/validation-update"
import { handleApiError, ValidationError, NotFoundError, logError } from "@/lib/error-handler"
import { createReport, getAllReports, getReportById, updateReport, deleteReport } from "@/lib/database/reports"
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

    // Sanitize update data using the new sanitization function
    const sanitizedUpdateData = {
      ...rawUpdateData,
      title: rawUpdateData.title ? sanitizeUpdateInput(rawUpdateData.title) : undefined,
      description: rawUpdateData.description ? sanitizeUpdateInput(rawUpdateData.description) : undefined,
      location: rawUpdateData.location ? sanitizeUpdateInput(rawUpdateData.location) : undefined,
      response: rawUpdateData.response ? sanitizeUpdateInput(rawUpdateData.response) : undefined,
      name: rawUpdateData.name ? sanitizeUpdateInput(rawUpdateData.name) : undefined,
      class: rawUpdateData.class ? sanitizeUpdateInput(rawUpdateData.class) : undefined,
      contact: rawUpdateData.contact ? sanitizeUpdateInput(rawUpdateData.contact) : undefined,
      witnesses: rawUpdateData.witnesses ? sanitizeUpdateInput(rawUpdateData.witnesses) : undefined,
      previousReports: rawUpdateData.previousReports ? sanitizeUpdateInput(rawUpdateData.previousReports) : undefined,
      injuryDescription: rawUpdateData.injuryDescription ? sanitizeUpdateInput(rawUpdateData.injuryDescription) : undefined,
      status: rawUpdateData.status,
      category: rawUpdateData.category,
      urgency: rawUpdateData.urgency,
      anonymous: rawUpdateData.anonymous,
      hasInjuries: rawUpdateData.hasInjuries,
      bullyingType: rawUpdateData.bullyingType,
      frequency: rawUpdateData.frequency,
    }

    // Use the new update validation - only validates fields being updated
    const validation = validateReportUpdate(sanitizedUpdateData)
    
    if (!validation.isValid) {
      throw new ValidationError("Validation failed", validation.errors)
    }

    const existingReport = await getReportById(id)

    let updates: { date: string; message: string }[] = existingReport?.updates ?? []

    if (sanitizedUpdateData.response) {
      const newMessage = sanitizedUpdateData.response
      const isDuplicate = updates.some(u => u.message === newMessage)

      if (!isDuplicate) {
        updates.push({
          date: new Date().toISOString().split("T")[0],
          message: newMessage,
        })
      }
    }
    
    // Filter out undefined, null, and empty string values to ensure proper merging
    const filteredUpdateData = Object.fromEntries(
      Object.entries(sanitizedUpdateData).filter(([key, value]) => 
        value !== undefined && value !== null && value !== ""
      )
    )
    
    // Add updates array to the filtered data
    const finalUpdateData = { ...filteredUpdateData, updates }
    
    // Update the report with filtered data
    const updatedReport = await updateReport(id, finalUpdateData)

    if (!updatedReport) {
      throw new NotFoundError("Report")
    }


    console.log("[v0] Report updated:", id)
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
