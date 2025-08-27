import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.split(" ")[1]
    if (!token) {
      return NextResponse.json({ error: "No token provided" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const query = searchParams.get("query") || ""
    const page = searchParams.get("page") || "0"
    const size = searchParams.get("size") || "10"

    const backendUrl = process.env.BACKEND_URL || "http://localhost:8080"
    const url = query
      ? `${backendUrl}/api/admin/users/search?query=${query}&page=${page}&size=${size}`
      : `${backendUrl}/api/admin/users?page=${page}&size=${size}`

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    })

    if (response.ok) {
      const usersData = await response.json()
      return NextResponse.json(usersData, { status: 200 })
    } else {
      const errorData = await response.text()
      console.error("Error from backend:", errorData)
      return NextResponse.json({ error: errorData }, { status: response.status })
    }
  } catch (error) {
    console.error("Error fetching users:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.split(" ")[1]
    if (!token) {
      return NextResponse.json({ error: "No token provided" }, { status: 401 })
    }

    const newUser = await request.json()
    const backendUrl = process.env.BACKEND_URL || "http://localhost:8080"

    let endpoint = ""
    switch (newUser.role) {
      case "ROLE_PLAYER":
        endpoint = "/api/auth/register" // Assuming register endpoint can be used by admin to create players
        break
      case "ROLE_COACH":
        endpoint = "/api/admin/coaches"
        break
      case "ROLE_RECEPTIONIST":
        endpoint = "/api/admin/receptionists"
        break
      case "ROLE_HR_STAFF":
        endpoint = "/api/admin/staff/hr"
        break
      case "ROLE_SCHEDULING_STAFF":
        endpoint = "/api/admin/staff/scheduling"
        break
      case "ROLE_OPERATIONS_MANAGER":
        endpoint = "/api/admin/staff/operations"
        break
      case "ROLE_ADMIN":
        // Admins creating other admins might need a specific endpoint or be handled differently
        return NextResponse.json(
          { error: "Admin role creation not directly supported via this endpoint" },
          { status: 400 },
        )
      default:
        return NextResponse.json({ error: "Invalid role specified" }, { status: 400 })
    }

    const response = await fetch(`${backendUrl}${endpoint}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newUser),
    })

    if (response.ok) {
      const responseData = await response.text() // Some endpoints return string
      return NextResponse.json({ message: responseData || "User created successfully" }, { status: 200 })
    } else {
      const errorData = await response.text()
      console.error("Error from backend:", errorData)
      return NextResponse.json({ error: errorData }, { status: response.status })
    }
  } catch (error) {
    console.error("Error creating user:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
