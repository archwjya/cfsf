import type { ObjectId } from "mongodb"

export interface User {
  _id?: ObjectId
  username: string
  email: string
  password: string
  role: "admin" | "user"
  fullName: string
  createdAt: Date
  updatedAt: Date
  isActive: boolean
}

export interface UserSession {
  _id?: ObjectId
  userId: ObjectId
  token: string
  refreshToken: string
  expiresAt: Date
  createdAt: Date
  userAgent?: string
  ipAddress?: string
}

export const UserCollectionName = "users"
export const UserSessionCollectionName = "user_sessions"
