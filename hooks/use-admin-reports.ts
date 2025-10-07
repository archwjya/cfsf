"use client"

import { useState, useEffect } from "react"

interface Report {
  id: string
  title: string
  category: string
  status: string
  urgency: string
  location?: string
  date: string
  description: string
  reporter: string
  response: string
  anonymous: boolean
  [key: string]: any
}

interface AdminReportsHook {
  reports: Report[]
  loading: boolean
  error: string | null
  createReport: (reportData: Partial<Report>) => Promise<boolean>
  updateReport: (id: string, updateData: Partial<Report>) => Promise<boolean>
  deleteReport: (id: string) => Promise<boolean>
  refreshReports: () => Promise<void>
}

export function useAdminReports(): AdminReportsHook {
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchReports = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch("/api/reports")

      if (response.ok) {
        const data = await response.json()
        setReports(data)
        console.log("[v0] Reports fetched from API successfully")
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to fetch reports")
      }
    } catch (apiError) {
      console.log("[v0] API not available, using mock data")
      // Fallback to mock data
      const mockReports: Report[] = [
        {
          id: "LPR-ABC123",
          title: "Keran Air Rusak di Toilet Lantai 2",
          category: "Fasilitas Sekolah",
          status: "Dalam Proses",
          urgency: "sedang",
          location: "Toilet Lantai 2",
          date: "2024-01-15",
          description:
            "Keran air di toilet lantai 2 sudah rusak sejak seminggu yang lalu. Air tidak bisa keluar sama sekali.",
          reporter: "Anonim",
          response: "Sedang menunggu tukang untuk perbaikan keran.",
          anonymous: true,
        },
        {
          id: "LPR-XYZ789GHI",
          title: "Bullying verbal di kelas",
          category: "Bullying/Perundungan",
          status: "Dalam Proses",
          urgency: "tinggi",
          location: "Ruang kelas XI IPS 1",
          date: "2024-01-14",
          description: "Saya sering diejek dan dihina oleh teman sekelas",
          reporter: "Anonim",
          response: "Sedang dalam proses investigasi dan konseling.",
          anonymous: true,
          hasInjuries: "tidak",
          bullyingType: "verbal",
          frequency: "daily",
          witnesses: "Beberapa teman sekelas melihat kejadian ini",
          previousReports: "Sudah lapor ke wali kelas tapi tidak ada tindakan",
          evidenceFiles: [
            {
              name: "bukti_chat.jpg",
              size: 2048576,
              type: "image/jpeg",
              url: "/placeholder-m0ik0.png",
            },
            {
              name: "video_kejadian.mp4",
              size: 15728640,
              type: "video/mp4",
              url: "/placeholder-dir3s.png",
            },
          ],
        },
        {
          id: "LPR-GHI789",
          title: "Kantin Kurang Bersih",
          category: "Kebersihan",
          status: "Menunggu",
          urgency: "rendah",
          location: "Kantin",
          date: "2024-01-13",
          description: "Meja dan kursi di kantin sering kotor dan tidak dibersihkan secara rutin.",
          reporter: "Sari P. (XI IPA 1)",
          response: "",
          anonymous: false,
          contactInfo: {
            name: "Sari Permata",
            class: "XI IPA 1",
            phone: "081987654321",
            email: "sari.permata@student.school.id",
          },
        },
      ]
      setReports(mockReports)
      setError("Using offline data - API not available")
    } finally {
      setLoading(false)
    }
  }

  const createReport = async (reportData: Partial<Report>): Promise<boolean> => {
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(reportData),
      })

      if (response.ok) {
        await fetchReports() // Refresh the list
        console.log("[v0] Report created successfully")
        return true
      } else {
        const errorData = await response.json()
        console.log("[v0] Error creating report:", errorData)
        setError(errorData.error || "Failed to create report")
        return false
      }
    } catch (error) {
      console.log("[v0] Error creating report:", error)
      setError("Failed to create report")
      return false
    }
  }

  const updateReport = async (id: string, updateData: Partial<Report>): Promise<boolean> => {
    try {
      // Filter out empty/undefined values to prevent overwriting existing data
      const filteredUpdateData = Object.fromEntries(
        Object.entries(updateData).filter(([key, value]) => 
          value !== undefined && value !== null && value !== ""
        )
      )

      const response = await fetch(`/api/reports?id=${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(filteredUpdateData),
      })

      if (response.ok) {
        // Update local state immediately for better UX - merge with existing data
        setReports((prev) => prev.map((report) => (report.id === id ? { ...report, ...filteredUpdateData } : report)))
        console.log("[v0] Report updated successfully")
        return true
      } else {
        const errorData = await response.json()
        console.log("[v0] Error updating report:", errorData)
        throw new Error(errorData.error || "Failed to update report")
      }
    } catch (error) {
      console.log("[v0] Error updating report:", error)
      // Still update local state as fallback - merge with existing data
      const filteredUpdateData = Object.fromEntries(
        Object.entries(updateData).filter(([key, value]) => 
          value !== undefined && value !== null && value !== ""
        )
      )
      setReports((prev) => prev.map((report) => (report.id === id ? { ...report, ...filteredUpdateData } : report)))
      setError("Updated locally - API not available")
      return true
    }
  }

  const deleteReport = async (id: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/reports?id=${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        // Remove from local state immediately
        setReports((prev) => prev.filter((report) => report.id !== id))
        console.log("[v0] Report deleted successfully")
        return true
      } else {
        const errorData = await response.json()
        console.log("[v0] Error deleting report:", errorData)
        setError(errorData.error || "Failed to delete report")
        return false
      }
    } catch (error) {
      console.log("[v0] Error deleting report:", error)
      setError("Failed to delete report")
      return false
    }
  }

  const refreshReports = async () => {
    await fetchReports()
  }

  useEffect(() => {
    fetchReports()
  }, [])

  return {
    reports,
    loading,
    error,
    createReport,
    updateReport,
    deleteReport,
    refreshReports,
  }
}
