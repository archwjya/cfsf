import { type NextRequest, NextResponse } from "next/server"
import { getAllReports } from "@/lib/database/reports"

export async function GET(request: NextRequest) {
  try {
    const reports = await getAllReports()

    // Add additional metadata for admin dashboard
    const detailedReports = reports.map((report: any) => ({
      ...report,
      createdAt: report.createdAt || report.date,
      updatedAt: report.updatedAt || new Date().toISOString(),
      priority:
        report.urgency === "darurat"
          ? "critical"
          : report.urgency === "tinggi"
            ? "high"
            : report.urgency === "sedang"
              ? "medium"
              : "low",
      assignedTo: report.status === "Dalam Proses" ? "Tim OSIS" : null,
    }))

    return NextResponse.json(detailedReports)
  } catch (error) {
    console.error("[v0] Error fetching detailed reports:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
