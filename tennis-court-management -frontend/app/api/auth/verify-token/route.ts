import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json()
    if (!token) {
      return NextResponse.json({ isValid: false, error: "No token provided" }, { status: 400 })
    }

    const backendUrl = process.env.BACKEND_URL || "http://localhost:8080"
    // Assuming a backend endpoint to validate JWT and return user info
    const response = await fetch(`${backendUrl}/api/auth/me`, {
      method: "GET", // Changed to GET as /api/auth/me is typically a GET endpoint
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    })

    if (response.ok) {
      const userData = await response.json()
      console.log("Token verification successful:", userData)
      return NextResponse.json({ isValid: true, user: userData }, { status: 200 })
    } else {
      const errorData = await response.text()
      console.error("Token verification failed:", errorData)
      return NextResponse.json({ isValid: false, error: errorData }, { status: response.status })
    }
  } catch (error) {
    console.error("Error verifying token with backend:", error)
    return NextResponse.json({ isValid: false, error: "Internal server error" }, { status: 500 })
  }
}
