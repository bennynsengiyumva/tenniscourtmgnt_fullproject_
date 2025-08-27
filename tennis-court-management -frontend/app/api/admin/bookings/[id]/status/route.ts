import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.headers.get("authorization")?.split(" ")[1]
    if (!token) {
      return NextResponse.json({ error: "No token provided" }, { status: 401 })
    }

    const { id } = params
    const { status } = await request.json() // Expecting { status: "CONFIRMED" | "CANCELLED" | "COMPLETED" }
    const backendUrl = process.env.BACKEND_URL || "http://localhost:8080"

    let endpoint = ""
    if (status === "CANCELLED") {
      const { reason } = await request.json() // Assuming reason is also sent for cancellation
      endpoint = `/api/public/bookings/${id}/cancel?reason=${encodeURIComponent(reason || "No reason provided")}`
    } else if (status === "COMPLETED") {
      endpoint = `/api/coach/bookings/${id}/complete` // Assuming coach can mark as complete
    } else {
      return NextResponse.json({ error: "Invalid status update" }, { status: 400 })
    }

    const response = await fetch(`${backendUrl}${endpoint}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    })

    if (response.ok) {
      const responseData = await response.text()
      return NextResponse.json({ message: responseData || `Booking status updated to ${status}` }, { status: 200 })
    } else {
      const errorData = await response.text()
      console.error("Error from backend:", errorData)
      return NextResponse.json({ error: errorData }, { status: response.status })
    }
  } catch (error) {
    console.error("Error updating booking status:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
