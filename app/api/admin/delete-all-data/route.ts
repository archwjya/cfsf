import { NextRequest, NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/database/connection"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { ObjectId } from "mongodb"

export async function POST(request: NextRequest) {
  try {
    // Get current user from JWT token in cookies (not authorization header)
    const token = request.cookies.get("access_token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    let decoded
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET!) as any
    } catch (error) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const userId = decoded.userId
    
    // Connect to database and get user
    const { db } = await connectToDatabase()
    const users = db.collection("users")
    
    const admin = await users.findOne({ _id: new ObjectId(userId) })
    if (!admin) {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 })
    }

    // Check if user is admin
    if (admin.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const { password } = await request.json()

    // Verify password
    if (!password) {
      return NextResponse.json({ error: "Password required" }, { status: 400 })
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password)
    if (!isPasswordValid) {
      return NextResponse.json({ error: "Invalid password" }, { status: 400 })
    }

    // Get all collection names
    const collections = await db.listCollections().toArray()
    console.log(`[DANGER] Starting complete data deletion by admin: ${admin.username}`)

    // Clear all collections except users and edits (for audit trail)
    const collectionsToDelete = collections.filter(collection => 
      collection.name !== "users" && collection.name !== "edits"
    )
    
    for (const collection of collectionsToDelete) {
      console.log(`[DANGER] Clearing collection: ${collection.name}`)
      const result = await db.collection(collection.name).deleteMany({})
      console.log(`[DANGER] Deleted ${result.deletedCount} documents from ${collection.name}`)
    }
    
    console.log(`[INFO] Preserved collections: users, edits (audit trail)`)

    // Clear evidence files from filesystem
    const fs = require("fs").promises
    const path = require("path")
    
    try {
      const uploadsDir = path.join(process.cwd(), "public", "uploads")
      const evidenceDir = path.join(uploadsDir, "evidence")
      
      // Check if directories exist before clearing
      try {
        await fs.access(evidenceDir)
        const files = await fs.readdir(evidenceDir)
        for (const file of files) {
          await fs.unlink(path.join(evidenceDir, file))
        }
        console.log(`[DANGER] Cleared ${files.length} evidence files`)
      } catch (err) {
        console.log("[INFO] Evidence directory not found or already empty")
      }
      
    } catch (error) {
      console.error("[ERROR] Failed to clear filesystem files:", error)
      // Continue with database clearing even if file deletion fails
    }

    console.log(`[DANGER] Complete data deletion completed by admin: ${admin.username}`)

    return NextResponse.json({ 
      message: "All data has been permanently deleted",
      clearedCollections: collections
        .filter((c: { name: string }) => c.name !== "users")
        .map((c: { name: any }) => c.name)
    })

  } catch (error) {
    console.error("[ERROR] Delete all data failed:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}