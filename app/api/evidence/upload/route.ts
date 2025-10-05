import { type NextRequest, NextResponse } from "next/server"
import { writeFile, mkdir } from "fs/promises"
import { existsSync } from "fs"
import path from "path"
import { validateFileUpload, isValidReportId } from "@/lib/validation"
import { handleApiError, ValidationError, logError } from "@/lib/error-handler"
import { createEvidence, getEvidenceByReportId, getAllEvidence, deleteEvidence } from "@/lib/database/evidence"
import { createReport, getAllReports, getReportById, updateReport, deleteReport } from "@/lib/database/reports"
import type { Report } from "@/lib/models/Report"



export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const filename = searchParams.get("filename")
    const reportId = searchParams.get("Id")

    if (!filename || !reportId) {
      throw new ValidationError("Missing parameters", {
        filename: !filename ? "Filename is required" : "",
        reportId: !reportId ? "Report ID is required" : "",
      })
    }

    if (!isValidReportId(reportId)) {
      throw new ValidationError("Invalid report ID format", { reportId: "Invalid report ID format" })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      throw new ValidationError("No file provided", { file: "File is required" })
    }

    // Validate file
    const fileValidation = validateFileUpload(file)
    if (!fileValidation.isValid) {
      throw new ValidationError("File validation failed", { file: fileValidation.error || "Invalid file" })
    }

    // Additional security checks
    if (filename.includes("..") || filename.includes("/") || filename.includes("\\")) {
      throw new ValidationError("Invalid filename", { filename: "Filename contains invalid characters" })
    }

    // Create upload directory if it doesn't exist
    const uploadDir = path.join(process.cwd(), "public", "uploads", "evidence")
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true })
    }

    function randomString(length: number) {
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
      let result = ""
      for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length))
      }
      return result
    }

    // Generate unique filename
    const randomStrings = randomString(10)
    const extension = path.extname(filename)
    const uniqueFilename = `${reportId}_${randomStrings}${extension}`
    const filePath = path.join(uploadDir, uniqueFilename)

    // Convert file to buffer and save
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filePath, buffer)

    const evidenceId = `EVD-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
    const evidenceData = {
      id: evidenceId,
      reportId,
      filename: uniqueFilename,
      originalName: filename,
      size: file.size,
      type: file.type,
      uploadedAt: new Date(),
      url: `api/reports/cdn/${uniqueFilename}/?key=${reportId}`,
      name: uniqueFilename
    }

    
    // map new data so it wil accept it
    const sanitizedData = {
      name: evidenceData.name ? evidenceData.name : "",
      size: evidenceData.size ? evidenceData.size : 0,
      type: evidenceData.type ? evidenceData.type : "",
      url: evidenceData.url ? evidenceData.url : "",
      uploadedAt: evidenceData.uploadedAt ? evidenceData.uploadedAt : new Date(),
    }
    //get report and update its evidence array
    const report = await getReportById(reportId)
    if (!report) {
      throw new ValidationError("Report not found", { reportId: "Associated report not found" })
    }

    report.evidenceFiles = report.evidenceFiles || []
    report.evidenceFiles.push(sanitizedData)

    const updates = await updateReport(reportId, { evidenceFiles: report.evidenceFiles, evidenceCount: report.evidenceFiles.length })
    // delay for 1 second to ensure file is written
    await new Promise(resolve => setTimeout(resolve, 1000))
    const newEvidence = await createEvidence(evidenceData)
  
    // Log the upload and the updates
 
    console.log("[v0] Evidence file uploaded:", uniqueFilename)
    console.log("[v0] Report updated:", reportId)
    return NextResponse.json({
      success: true,
      file: newEvidence,
      report: updates
    })
  } catch (error) {
    logError(error, "POST /api/evidence/upload")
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

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const reportId = searchParams.get("reportId")
   // show the img data
    if (reportId) {
      if (!isValidReportId(reportId)) {
        throw new ValidationError("Invalid report ID format", { reportId: "Invalid report ID format" })
      }
      const evidence = await getEvidenceByReportId(reportId)
      return NextResponse.json({ success: true, evidence })
    } else {
      const allEvidence = await getAllEvidence()
      return NextResponse.json({ success: true, evidence: allEvidence })
    }
  } catch (error) {
    logError(error, "GET /api/evidence/upload")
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
    const evidenceId = searchParams.get("id")

    if (!evidenceId) {
      throw new ValidationError("Missing evidence ID", { id: "Evidence ID is required" })
    }

    const deleted = await deleteEvidence(evidenceId)

    if (!deleted) {
      throw new ValidationError("Evidence not found", { id: "Evidence file not found" })
    }

    console.log("[v0] Evidence file deleted:", evidenceId)
    return NextResponse.json({ success: true })
  } catch (error) {
    logError(error, "DELETE /api/evidence/upload")
    const errorResponse = handleApiError(error)
    return NextResponse.json({ error: errorResponse.message }, { status: errorResponse.statusCode })
  }

}

