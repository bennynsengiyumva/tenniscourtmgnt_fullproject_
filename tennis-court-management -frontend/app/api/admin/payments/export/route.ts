import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.split(" ")[1]
    if (!token) {
      return NextResponse.json({ error: "No token provided" }, { status: 401 })
    }

    const backendUrl = process.env.BACKEND_URL || "http://localhost:8080"
    // Assuming backend has an endpoint to export payments, e.g., as CSV
    const response = await fetch(`${backendUrl}/api/admin/payments/export`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (response.ok) {
      const blob = await response.blob()
      const headers = new Headers(response.headers)
      return new NextResponse(blob, { status: 200, headers })
    } else {
      const errorData = await response.text()
      console.error("Error from backend:", errorData)
      return NextResponse.json({ error: errorData }, { status: response.status })
    }
  } catch (error) {
    console.error("Error exporting payments:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
