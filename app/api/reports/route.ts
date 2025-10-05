import { type NextRequest, NextResponse } from "next/server"
import { validateReportData, generateReportId, sanitizeInput } from "@/lib/validation"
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
    const secret = searchParams.get("secret")
    if (!id) {
      throw new ValidationError("Missing report ID", { id: "Report ID is required" })
    }

    const rawUpdateData = await request.json()

    // Sanitize update data
    const sanitizedUpdateData = {
      ...rawUpdateData,
      title: rawUpdateData.title ? sanitizeInput(rawUpdateData.title) : undefined,
      description: rawUpdateData.description ? sanitizeInput(rawUpdateData.description) : undefined,
      location: rawUpdateData.location ? sanitizeInput(rawUpdateData.location) : undefined,
      response: rawUpdateData.response ? sanitizeInput(rawUpdateData.response) : undefined,
    }

    // Validate update data (partial validation)

    const validation = validateReportData(sanitizedUpdateData)
    const errorMessage = Object.values(validation.errors)[0]
    // skip validation if the only error is about name when anonymous is true and also secret is provided
    if (!validation.isValid && !secret && errorMessage !== "Nama harus diisi jika tidak anonim") {
      // do stuff here
      throw new ValidationError("Validation failed", validation.errors)
    }

    const existingReport = await getReportById(id) // bikin fungsi ini kalau belum ada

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
    var updatedReport: Report | null = null
    if (!secret) {
      // normal update
      updatedReport = await updateReport(id, { ...sanitizedUpdateData, updates })

      if (!updatedReport) {
        throw new NotFoundError("Report")
      }
    } else {
      // secret = true case
      updatedReport = await updateReport(id, { ...rawUpdateData, })
      // or do nothing, or handle it differently, depending on what you want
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
