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
      
      const response = await fetch("/api/reports/overview")
      
      if (!response.ok) {
        throw new Error("Failed to fetch overview data")
      }
      
      const overviewData = await response.json()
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