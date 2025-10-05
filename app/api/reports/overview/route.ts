import { type NextRequest, NextResponse } from "next/server"
import { getReportStats, getAllReports } from "@/lib/database/reports"

export async function GET(request: NextRequest) {
  try {
    const [stats, reports] = await Promise.all([getReportStats(), getAllReports()])

    // Calculate real monthly trends from reports
    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
    ]
    // Group by month and count
    const monthlyMap = new Map()
    const resolvedMap = new Map()
    for (const report of reports) {
      if (!report.date) continue
      const dateObj = new Date(report.date)
  if (isNaN(dateObj.getTime())) continue
      const month = dateObj.getMonth()
      const year = dateObj.getFullYear()
      const key = `${year}-${month}`
      monthlyMap.set(key, (monthlyMap.get(key) || 0) + 1)
      if (report.status === "Selesai") {
        resolvedMap.set(key, (resolvedMap.get(key) || 0) + 1)
      }
    }
    // Sort by year-month ascending
    const sortedKeys = Array.from(monthlyMap.keys()).sort()
    const monthlyTrends = sortedKeys.map(key => {
      const [year, month] = key.split("-").map(Number)
      return {
        name: `${monthNames[month]} ${year}`,
        reports: monthlyMap.get(key),
        resolved: resolvedMap.get(key) || 0
      }
    })

    const overview = {
      statistics: {
        total: stats.total,
        pending: stats.pending,
        inProgress: stats.inProgress,
        resolved: stats.resolved,
      },
      categoryDistribution: stats.byCategory,
      urgencyDistribution: stats.byUrgency,
      monthlyTrends,
      recentReports: reports
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5),
    }

    return NextResponse.json(overview)
  } catch (error) {
    console.error("[v0] Error fetching overview:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
