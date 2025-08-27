import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { email, code } = await request.json()
    const backendUrl = process.env.BACKEND_URL || "http://localhost:8080"

    const response = await fetch(`${backendUrl}/api/auth/verify-login?email=${email}&code=${code}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })

    if (response.ok) {
      const authResponse = await response.json() // Expecting { token: string, userId: number, twoFactorRequired: boolean }
      return NextResponse.json(authResponse, { status: 200 })
    } else {
      const errorData = await response.text()
      console.error("Error from backend:", errorData)
      return NextResponse.json({ error: errorData }, { status: response.status })
    }
  } catch (error) {
    console.error("Error during login verification:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
