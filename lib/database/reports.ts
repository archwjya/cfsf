import { getDatabase } from "../mongodb"
import { type Report, ReportCollectionName } from "../models/Report"

export async function createReport(reportData: Omit<Report, "_id" | "createdAt" | "updatedAt">): Promise<Report> {
  const db = await getDatabase()
  const reports = db.collection<Report>(ReportCollectionName)

  const newReport: Report = {
    ...reportData,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const result = await reports.insertOne(newReport)
  return { ...newReport, _id: result.insertedId }
}

export async function getAllReports(): Promise<Report[]> {
  const db = await getDatabase()
  const reports = db.collection<Report>(ReportCollectionName)

  console.log("[REPORTS] Fetching all reports...")
  const result = await reports.find({}).sort({ createdAt: -1 }).toArray()
  console.log("[REPORTS] Found", result.length, "reports")
  
  return result
}

export async function getReportById(id: string): Promise<Report | null> {
  const db = await getDatabase()
  const reports = db.collection<Report>(ReportCollectionName)

  return reports.findOne({ id })
}

export async function updateReport(id: string, updateData: Partial<Report>): Promise<Report | null> {
  const db = await getDatabase()
  const reports = db.collection<Report>(ReportCollectionName)

  const result = await reports.findOneAndUpdate(
    { id },
    {
      $set: {
        ...updateData,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  )

  return result
}

export async function deleteReport(id: string): Promise<boolean> {
  const db = await getDatabase()
  const reports = db.collection<Report>(ReportCollectionName)

  const result = await reports.deleteOne({ id })
  return result.deletedCount > 0
}

export async function getReportStats(): Promise<{
  total: number
  pending: number
  inProgress: number
  resolved: number
  byCategory: { [key: string]: number }
  byUrgency: { [key: string]: number }
}> {
  const db = await getDatabase()
  const reports = db.collection<Report>(ReportCollectionName)

  console.log("[STATS] Getting report statistics...")

  const [total, pending, inProgress, resolved, categoryStats, urgencyStats] = await Promise.all([
    reports.countDocuments(),
    reports.countDocuments({ status: "Menunggu" }),
    reports.countDocuments({ status: "Dalam Proses" }),
    reports.countDocuments({ status: "Selesai" }),
    reports.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]).toArray(),
    reports.aggregate([{ $group: { _id: "$urgency", count: { $sum: 1 } } }]).toArray(),
  ])

  console.log("[STATS] Raw counts - total:", total, "pending:", pending, "inProgress:", inProgress, "resolved:", resolved)
  console.log("[STATS] Category stats:", categoryStats)
  console.log("[STATS] Urgency stats:", urgencyStats)

  const byCategory: { [key: string]: number } = {}
  categoryStats.forEach((stat: any) => {
    if (stat._id && stat.count) {
      byCategory[stat._id] = stat.count
    }
  })

  const byUrgency: { [key: string]: number } = {}
  urgencyStats.forEach((stat: any) => {
    if (stat._id && stat.count) {
      byUrgency[stat._id] = stat.count
    }
  })

  const result = {
    total: total || 0,
    pending: pending || 0,
    inProgress: inProgress || 0,
    resolved: resolved || 0,
    byCategory,
    byUrgency,
  }

  console.log("[STATS] Final result:", result)
  return result
}
