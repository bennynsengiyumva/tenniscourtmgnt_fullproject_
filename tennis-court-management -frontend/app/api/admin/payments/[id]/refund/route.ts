import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.headers.get("authorization")?.split(" ")[1]
    if (!token) {
      return NextResponse.json({ error: "No token provided" }, { status: 401 })
    }

    const { id } = params
    const backendUrl = process.env.BACKEND_URL || "http://localhost:8080"
    // Assuming backend has an endpoint to process refunds by payment ID
    const response = await fetch(`${backendUrl}/api/payments/${id}/refund`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    })

    if (response.ok) {
      const responseData = await response.text()
      return NextResponse.json({ message: responseData || "Payment refunded successfully" }, { status: 200 })
    } else {
      const errorData = await response.text()
      console.error("Error from backend:", errorData)
      return NextResponse.json({ error: errorData }, { status: response.status })
    }
  } catch (error) {
    console.error("Error processing refund:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
