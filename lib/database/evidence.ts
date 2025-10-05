import { connectToDatabase } from "./connection"
import type { ObjectId } from "mongodb"

export interface Evidence {
  _id?: ObjectId
  id: string
  reportId: string
  filename: string
  originalName: string
  size: number
  type: string
  uploadedAt: Date
  url: string
  createdAt: Date
  updatedAt: Date
}

export async function createEvidence(
  evidenceData: Omit<Evidence, "_id" | "createdAt" | "updatedAt">,
): Promise<Evidence> {
  const { db } = await connectToDatabase()

  const evidence: Omit<Evidence, "_id"> = {
    ...evidenceData,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const result = await db.collection("evidence").insertOne(evidence)

  return {
    _id: result.insertedId,
    ...evidence,
  }
}

export async function getEvidenceByReportId(reportId: string): Promise<Evidence[]> {
  const { db } = await connectToDatabase()

  const evidence = await db.collection("evidence").find({ reportId }).sort({ createdAt: -1 }).toArray()

  return evidence as Evidence[]
}

export async function getEvidenceByName(name: string): Promise<Evidence[]> {
  const { db } = await connectToDatabase()

  const evidence = await db.collection("evidence").find({ originalName: name }).sort({ createdAt: -1 }).toArray()

  return evidence as Evidence[]
}

export async function getAllEvidence(): Promise<Evidence[]> {
  const { db } = await connectToDatabase()

  const evidence = await db.collection("evidence").find({}).sort({ createdAt: -1 }).toArray()

  return evidence as Evidence[]
}

export async function deleteEvidence(evidenceId: string): Promise<boolean> {
  const { db } = await connectToDatabase()

  const result = await db.collection("evidence").deleteOne({ id: evidenceId })

  return result.deletedCount > 0
}

export async function getEvidenceById(evidenceId: string): Promise<Evidence | null> {
  const { db } = await connectToDatabase()

  const evidence = await db.collection("evidence").findOne({ id: evidenceId })

  return evidence as Evidence | null
}
