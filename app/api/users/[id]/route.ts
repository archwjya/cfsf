import { type NextRequest, NextResponse } from "next/server"
import { getUserById, updateUser } from "@/lib/database/users"
import { verifyAccessToken } from "@/lib/auth"
import { z } from "zod"

const updateUserSchema = z.object({
  username: z.string().min(3).optional(),
  email: z.string().email().optional(),
  fullName: z.string().min(1).optional(),
  role: z.enum(["admin", "user"]).optional(),
  isActive: z.boolean().optional(),
})

// GET - Get user by ID
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const accessToken = request.cookies.get("access_token")?.value

    if (!accessToken) {
      return NextResponse.json({ error: "Access token required" }, { status: 401 })
    }

    const payload = await verifyAccessToken(accessToken)
    if (!payload) {
      return NextResponse.json({ error: "Invalid access token" }, { status: 401 })
    }

    // Users can only access their own data unless they're admin
    if (payload.userId !== params.id && payload.role !== "admin") {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const user = await getUserById(params.id)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Return user without password
    const { password, ...userWithoutPassword } = user

    return NextResponse.json({ user: userWithoutPassword })
  } catch (error) {
    console.error("Get user error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// PUT - Update user
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const accessToken = request.cookies.get("access_token")?.value

    if (!accessToken) {
      return NextResponse.json({ error: "Access token required" }, { status: 401 })
    }

    const payload = await verifyAccessToken(accessToken)
    if (!payload) {
      return NextResponse.json({ error: "Invalid access token" }, { status: 401 })
    }

    // Users can only update their own data unless they're admin
    if (payload.userId !== params.id && payload.role !== "admin") {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const body = await request.json()
    const updateData = updateUserSchema.parse(body)

    // Non-admin users cannot change role or isActive status
    if (payload.role !== "admin") {
      delete updateData.role
      delete updateData.isActive
    }

    const updatedUser = await updateUser(params.id, updateData)
    if (!updatedUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Return user without password
    const { password, ...userWithoutPassword } = updatedUser

    return NextResponse.json({
      success: true,
      user: userWithoutPassword,
    })
  } catch (error) {
    console.error("Update user error:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input data", details: error.errors }, { status: 400 })
    }

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
