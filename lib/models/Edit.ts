import type { ObjectId } from "mongodb"

export interface EditRecord {
  _id?: ObjectId
  reportId: string
  editedBy: string // admin username or id
  editedAt: Date
  beforeData: any // snapshot of data before edit
  afterData: any // snapshot of data after edit
  changedFields: string[] // list of fields that were changed
  action: "update" | "create" | "delete"
}

export const EditCollectionName = "edits"