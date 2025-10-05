import { type NextRequest, NextResponse } from "next/server"
import { getUserByUsername, initializeDefaultAdmin } from "@/lib/database/users"
import { verifyPassword, generateAccessToken, generateRefreshToken, createUserSession } from "@/lib/auth"
import { z } from "zod"

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
})

export async function POST(request: NextRequest) {
  try {
    // Initialize default admin if needed
    await initializeDefaultAdmin()

    const body = await request.json()
    const { username, password } = loginSchema.parse(body)

    // Find user by username
    const user = await getUserByUsername(username)
    if (!user) {
      return NextResponse.json({ error: "Invalid username or password" }, { status: 401 })
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, user.password)
    if (!isValidPassword) {
      return NextResponse.json({ error: "Invalid username or password" }, { status: 401 })
    }

    // Generate tokens (await the promises!)
    const accessToken = await generateAccessToken(user)
    const refreshToken = await generateRefreshToken(user)

    // Create session
    const userAgent = request.headers.get("user-agent") || undefined
    const ipAddress =
      request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || request.ip || undefined

    await createUserSession(user._id!, accessToken, refreshToken, userAgent, ipAddress)

    // Set HTTP-only cookies
    const response = NextResponse.json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        fullName: user.fullName,
      },
    })

    // Set secure cookies
    response.cookies.set("access_token", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60, // 1 hour
      path: "/", // Ensure cookie is sent on all routes
    })

    response.cookies.set("refresh_token", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/", // Ensure cookie is sent on all routes
    })

    return response
  } catch (error) {
    console.error("Login error:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input data", details: error.errors }, { status: 400 })
    }

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
