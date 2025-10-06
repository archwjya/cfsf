import { type NextRequest, NextResponse } from "next/server"
import { getUserById, updateUser } from "@/lib/database/users"
import { verifyPassword, hashPassword } from "@/lib/auth"
import { handleApiError, ValidationError, logError } from "@/lib/error-handler"
import jwt from "jsonwebtoken"

export async function POST(request: NextRequest) {
  try {
    const { currentPassword, newPassword } = await request.json()

    if (!currentPassword || !newPassword) {
      throw new ValidationError("Password saat ini dan password baru diperlukan", {
        currentPassword: "Password saat ini diperlukan",
        newPassword: "Password baru diperlukan"
      })
    }

    if (newPassword.length < 6) {
      throw new ValidationError("Password baru terlalu pendek", {
        newPassword: "Password minimal 6 karakter"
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

    // Hash new password
    const hashedNewPassword = await hashPassword(newPassword)

    // Update password
    const updatedUser = await updateUser(userId, { password: hashedNewPassword })
    if (!updatedUser) {
      throw new Error("Gagal mengubah password")
    }

    console.log("[v0] Password changed for user:", userId)
    return NextResponse.json({ success: true, message: "Password berhasil diubah" })

  } catch (error) {
    logError(error, "POST /api/auth/change-password")
    const errorResponse = handleApiError(error)
    return NextResponse.json({ error: errorResponse.message }, { status: errorResponse.statusCode })
  }
}