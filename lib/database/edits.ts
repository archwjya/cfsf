import { getDatabase } from "../mongodb"
import { type EditRecord, EditCollectionName } from "../models/Edit"

export async function createEditRecord(editData: Omit<EditRecord, "_id">): Promise<EditRecord> {
  const db = await getDatabase()
  const edits = db.collection<EditRecord>(EditCollectionName)

  const newEdit: EditRecord = {
    ...editData,
  }

  const result = await edits.insertOne(newEdit)
  return { ...newEdit, _id: result.insertedId }
}

export async function getEditsByReportId(reportId: string): Promise<EditRecord[]> {
  const db = await getDatabase()
  const edits = db.collection<EditRecord>(EditCollectionName)

  return edits.find({ reportId }).sort({ editedAt: -1 }).toArray()
}

export async function getAllEdits(): Promise<EditRecord[]> {
  const db = await getDatabase()
  const edits = db.collection<EditRecord>(EditCollectionName)

  return edits.find({}).sort({ editedAt: -1 }).toArray()
}