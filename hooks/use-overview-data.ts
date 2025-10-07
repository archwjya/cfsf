"use client"

import { useState, useEffect } from "react"

interface OverviewStats {
  total: number
  pending: number
  inProgress: number
  resolved: number
}

interface MonthlyTrend {
  name: string
  reports: number
  resolved: number
}

interface CategoryData {
  [key: string]: number
}

interface UrgencyData {
  [key: string]: number
}

interface OverviewData {
  statistics: OverviewStats
  categoryDistribution: CategoryData
  urgencyDistribution: UrgencyData
  monthlyTrends: MonthlyTrend[]
  recentReports: any[]
}

export function useOverviewData() {
  const [data, setData] = useState<OverviewData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchOverviewData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Add cache-busting timestamp to prevent caching issues
      const timestamp = new Date().getTime()
      const response = await fetch(`/api/reports/overview?t=${timestamp}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      })
      
      if (!response.ok) {
        throw new Error("Failed to fetch overview data")
      }
      
      const overviewData = await response.json()
      console.log("[OVERVIEW HOOK] Fetched data:", overviewData)
      setData(overviewData)
    } catch (err) {
      console.error("Error fetching overview data:", err)
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOverviewData()
  }, [])

  return {
    data,
    loading,
    error,
    refreshData: fetchOverviewData
  }
}