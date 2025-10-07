import { type NextRequest, NextResponse } from "next/server"
import { getReportStats, getAllReports } from "@/lib/database/reports"

export async function GET(request: NextRequest) {
  try {
    console.log("[OVERVIEW] Starting overview data fetch...")
    
    const [stats, reports] = await Promise.all([getReportStats(), getAllReports()])
    
    console.log("[OVERVIEW] Raw stats:", stats)
    console.log("[OVERVIEW] Reports count:", reports.length)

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
        total: stats.total || 0,
        pending: stats.pending || 0,
        inProgress: stats.inProgress || 0,
        resolved: stats.resolved || 0,
      },
      categoryDistribution: stats.byCategory || {},
      urgencyDistribution: stats.byUrgency || {},
      monthlyTrends: monthlyTrends || [],
      recentReports: (reports || [])
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5),
    }

    console.log("[OVERVIEW] Final overview data:", overview)

    return NextResponse.json(overview)
  } catch (error) {
    console.error("[v0] Error fetching overview:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
