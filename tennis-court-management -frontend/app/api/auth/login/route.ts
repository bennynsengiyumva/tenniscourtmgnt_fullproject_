import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()
    const backendUrl = process.env.BACKEND_URL || "http://localhost:8080"

    const response = await fetch(`${backendUrl}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    })

    if (response.ok) {
      const message = await response.text() // Expecting "OTP sent to your email..."
      return NextResponse.json({ message }, { status: 200 })
    } else {
      const errorData = await response.text()
      console.error("Error from backend:", errorData)
      return NextResponse.json({ error: errorData }, { status: response.status })
    }
  } catch (error) {
    console.error("Error during login:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
