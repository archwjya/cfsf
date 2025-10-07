import { type NextRequest, NextResponse } from "next/server"
import { getAllEdits, getEditsByReportId } from "@/lib/database/edits"
import { handleApiError, logError } from "@/lib/error-handler"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const reportId = searchParams.get("reportId")

    if (reportId) {
      // Get edits for specific report
      const edits = await getEditsByReportId(reportId)
      return NextResponse.json(edits)
    } else {
      // Get all edits
      const edits = await getAllEdits()
      return NextResponse.json(edits)
    }
  } catch (error) {
    logError(error, "GET /api/edits")
    const errorResponse = handleApiError(error)
    return NextResponse.json({ error: errorResponse.message }, { status: errorResponse.statusCode })
  }
}