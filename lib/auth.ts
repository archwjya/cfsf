"use server"
import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"
import type { User, UserSession } from "./models/User"
import { getDatabase } from "./mongodb"
import type { ObjectId } from "mongodb"



const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production"
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "your-refresh-secret-key"
const JWT_EXPIRES_IN = "1h"
const REFRESH_TOKEN_EXPIRES_IN = "7d"

export interface JWTPayload {
  userId: string
  username: string
  email: string
  role: string
}

export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12
  return bcrypt.hash(password, saltRounds)
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

export async function generateAccessToken(user: User): Promise<string> {
  const payload: JWTPayload = {
    userId: user._id!.toString(),
    username: user.username,
    email: user.email,
    role: user.role,
  }

  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
}

export async function generateRefreshToken(user: User): Promise<string> {
  const payload = {
    userId: user._id!.toString(),
    type: "refresh",
  }

  return jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRES_IN })
}

export async function verifyAccessToken(token: string): Promise<JWTPayload | null> {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload
  } catch (error) {
    console.error("JWT verification failed:", error)
    return null
  }
}

export async function verifyRefreshToken(token: string): Promise<{ userId: string } | null> {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET) as { userId: string }
  } catch (error) {
    console.error("Refresh token verification failed:", error)
    return null
  }
}

export async function createUserSession(
  userId: ObjectId,
  accessToken: string,
  refreshToken: string,
  userAgent?: string,
  ipAddress?: string,
): Promise<void> {
  const db = await getDatabase()
  const sessions = db.collection<UserSession>("user_sessions")

  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + 7) // 7 days

  await sessions.insertOne({
    userId,
    token: accessToken,
    refreshToken,
    expiresAt,
    createdAt: new Date(),
    userAgent,
    ipAddress,
  })
}

export async function invalidateUserSession(refreshToken: string): Promise<void> {
  const db = await getDatabase()
  const sessions = db.collection<UserSession>("user_sessions")

  await sessions.deleteOne({ refreshToken })
}

export async function findValidSession(refreshToken: string): Promise<UserSession | null> {
  const db = await getDatabase()
  const sessions = db.collection<UserSession>("user_sessions")

  return sessions.findOne({
    refreshToken,
    expiresAt: { $gt: new Date() },
  })
}
