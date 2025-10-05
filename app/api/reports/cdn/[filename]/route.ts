import { type NextRequest, NextResponse } from "next/server"
import { readFile } from "fs/promises"
import { existsSync } from "fs"
import path from "path"
//import getreportbyid
import { getReportById } from "@/lib/database/reports"

export async function GET(request: NextRequest, { params }: { params: { filename: string } }) {
  try {
    const { searchParams } = new URL(request.url)
    const reportId = searchParams.get("key")
    const filename = params.filename

    if (!reportId) {
      return NextResponse.json({ error: "Report ID (key) is required" }, { status: 400 })
    }

    // Construct file path
    const filePath = path.join(process.cwd(), "public", "uploads", "evidence", filename)

    // Check if file exists
    if (!existsSync(filePath)) {
      return NextResponse.json({ error: "File not found" }, { status: 404 })
    }

    // Verify the file belongs to the report by checking the database
    const report = await getReportById(reportId)
    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 })
    }
    var name = filename

    if (!report.evidenceFiles || !report.evidenceFiles.some(file => file.name === name)) {
      return NextResponse.json({ error: "File does not belong to the specified report" }, { status: 403 })
    }

    // Read and return file
    const fileBuffer = await readFile(filePath)
    const extension = path.extname(filename).toLowerCase()

    // Determine content type
    let contentType = "application/octet-stream"
    if ([".jpg", ".jpeg"].includes(extension)) contentType = "image/jpeg"
    else if (extension === ".png") contentType = "image/png"
    else if (extension === ".gif") contentType = "image/gif"
    else if (extension === ".mp4") contentType = "video/mp4"
    else if (extension === ".mov") contentType = "video/quicktime"
    else if (extension === ".avi") contentType = "video/x-msvideo"

    return new NextResponse(new Uint8Array(fileBuffer), {
      headers: {
        "Content-Type": contentType,
        "Content-Length": fileBuffer.length.toString(),
        "Cache-Control": "public, max-age=31536000",
      },
    })
  } catch (error) {
    console.error("[v0] Error serving file:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
