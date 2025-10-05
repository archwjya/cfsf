import { type NextRequest, NextResponse } from "next/server"
import { verifyRefreshToken, generateAccessToken, findValidSession } from "@/lib/auth"
import { getUserById } from "@/lib/database/users"

export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get("refresh_token")?.value

    if (!refreshToken) {
      return NextResponse.json({ error: "Refresh token not found" }, { status: 401 })
    }

    // Verify refresh token
    const payload = await verifyRefreshToken(refreshToken)
    if (!payload) {
      return NextResponse.json({ error: "Invalid refresh token" }, { status: 401 })
    }

    // Check if session exists and is valid
    const session = await findValidSession(refreshToken)
    if (!session) {
      return NextResponse.json({ error: "Session not found or expired" }, { status: 401 })
    }

    // Get user data
    const user = await getUserById(payload.userId)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 401 })
    }

    // Generate new access token
    const newAccessToken = await generateAccessToken(user)

    // Set new access token cookie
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

    response.cookies.set("access_token", newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60, // 1 hour
    })

    return response
  } catch (error) {
    console.error("Token refresh error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
