import type { ObjectId } from "mongodb"

export interface EvidenceFile {
  name: string
  size: number
  type: string
  url: string
  uploadedAt: Date
}

export interface ContactInfo {
  name: string
  class: string
  phone?: string
  email?: string
}

export interface Report {
  evidence: any
  updates: { date: string; message: string }[]
  _id?: ObjectId
  id: string // Custom tracking ID (e.g., LPR-ABC123)
  title: string
  category: string
  description: string
  location?: string
  urgency: "rendah" | "sedang" | "tinggi" | "darurat"
  status: "Menunggu" | "Dalam Proses" | "Selesai"
  anonymous: boolean

  // Reporter information
  name?: string
  class?: string
  contact?: string
  contactInfo?: ContactInfo
  reporter: string

  // Bullying specific fields
  hasInjuries?: "ya" | "tidak"
  injuryDescription?: string
  bullyingType?: "fisik" | "verbal" | "sosial" | "cyber"
  frequency?: "once" | "weekly" | "daily" | "ongoing"
  witnesses?: string
  previousReports?: string

  // Evidence
  evidenceCount?: number
  evidenceFiles?: EvidenceFile[]

  // Admin response
  response?: string

  // Timestamps
  date: string
  createdAt: Date
  updatedAt: Date

  // Admin tracking
  assignedTo?: ObjectId
  resolvedAt?: Date
  resolvedBy?: ObjectId
}

export const ReportCollectionName = "reports"
