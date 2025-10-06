import { type NextRequest, NextResponse } from "next/server"
import { getUserById, getUserByUsername, updateUser } from "@/lib/database/users"
import { verifyPassword } from "@/lib/auth"
import { handleApiError, ValidationError, logError } from "@/lib/error-handler"
import jwt from "jsonwebtoken"

export async function POST(request: NextRequest) {
  try {
    const { newUsername, currentPassword } = await request.json()

    if (!newUsername || !currentPassword) {
      throw new ValidationError("Username baru dan password saat ini diperlukan", { 
        newUsername: "Username baru diperlukan",
        currentPassword: "Password saat ini diperlukan"
      })
    }

    // Get current user from JWT token
    const token = request.cookies.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any
    const userId = decoded.userId

    // Get current user
    const user = await getUserById(userId)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Verify current password
    const isValidPassword = await verifyPassword(currentPassword, user.password)
    if (!isValidPassword) {
      throw new ValidationError("Password saat ini tidak benar", {
        currentPassword: "Password saat ini tidak benar"
      })
    }

    // Check if new username is already taken
    const existingUser = await getUserByUsername(newUsername)
    if (existingUser && existingUser._id?.toString() !== userId) {
      throw new ValidationError("Username sudah digunakan", {
        newUsername: "Username sudah digunakan"
      })
    }

    // Update username
    const updatedUser = await updateUser(userId, { username: newUsername })
    if (!updatedUser) {
      throw new Error("Gagal mengubah username")
    }

    console.log("[v0] Username changed for user:", userId)
    return NextResponse.json({ success: true, message: "Username berhasil diubah" })

  } catch (error) {
    logError(error, "POST /api/auth/change-username")
    const errorResponse = handleApiError(error)
    return NextResponse.json({ error: errorResponse.message }, { status: errorResponse.statusCode })
  }
}