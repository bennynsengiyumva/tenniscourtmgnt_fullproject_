import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.split(" ")[1]
    if (!token) {
      return NextResponse.json({ error: "No token provided" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const startTime = searchParams.get("startTime")
    const endTime = searchParams.get("endTime")
    const page = searchParams.get("page") || "0"
    const size = searchParams.get("size") || "10"

    const backendUrl = process.env.BACKEND_URL || "http://localhost:8080"
    let url = `${backendUrl}/api/public/courts?page=${page}&size=${size}`

    if (startTime && endTime) {
      url = `${backendUrl}/api/public/courts/available?startTime=${startTime}&endTime=${endTime}`
    }

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    })

    if (response.ok) {
      const courtsData = await response.json()
      return NextResponse.json(courtsData, { status: 200 })
    } else {
      const errorData = await response.text()
      console.error("Error from backend:", errorData)
      return NextResponse.json({ error: errorData }, { status: response.status })
    }
  } catch (error) {
    console.error("Error fetching courts:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
