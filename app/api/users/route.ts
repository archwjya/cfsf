import { type NextRequest, NextResponse } from "next/server"
import { createUser } from "@/lib/database/users"
import { verifyAccessToken } from "@/lib/auth"
import { z } from "zod"

const createUserSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  fullName: z.string().min(1, "Full name is required"),
  role: z.enum(["admin", "user"]).default("user"),
})

// GET - List all users (admin only)
export async function GET(request: NextRequest) {
  try {
    const accessToken = request.cookies.get("access_token")?.value

    if (!accessToken) {
      return NextResponse.json({ error: "Access token required" }, { status: 401 })
    }

    const payload = await verifyAccessToken(accessToken)
    if (!payload || payload.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    // For now, return basic info - in production you'd implement proper user listing
    return NextResponse.json({
      message: "User management endpoint - implement user listing as needed",
    })
  } catch (error) {
    console.error("Get users error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST - Create new user (admin only)
export async function POST(request: NextRequest) {
  try {
    const accessToken = request.cookies.get("access_token")?.value

    if (!accessToken) {
      return NextResponse.json({ error: "Access token required" }, { status: 401 })
    }

    const payload = await verifyAccessToken(accessToken)
    if (!payload || payload.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const body = await request.json()
    const userData = createUserSchema.parse(body)

    // Create user
    const newUser = await createUser({ ...userData, isActive: true })

    // Return user without password
    const { password, ...userWithoutPassword } = newUser

    return NextResponse.json(
      {
        success: true,
        user: userWithoutPassword,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Create user error:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input data", details: error.errors }, { status: 400 })
    }

    if (error instanceof Error && error.message.includes("already exists")) {
      return NextResponse.json({ error: error.message }, { status: 409 })
    }

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
