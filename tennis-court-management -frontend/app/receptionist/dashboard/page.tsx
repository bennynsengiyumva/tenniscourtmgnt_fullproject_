"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar, Users, MapPin, Clock, FileText, Bell } from "lucide-react"
import { useRouter } from "next/navigation"

const sidebarItems = [
  { icon: <Calendar className="h-4 w-4" />, label: "Dashboard", href: "/receptionist/dashboard" },
  { icon: <Clock className="h-4 w-4" />, label: "Bookings", href: "/receptionist/bookings" },
  { icon: <MapPin className="h-4 w-4" />, label: "Courts", href: "/receptionist/courts" },
  { icon: <Users className="h-4 w-4" />, label: "Coaches", href: "/receptionist/coaches" },
  {
    icon: <FileText className="h-4 w-4" />,
    label: "Coach Applications",
    href: "/receptionist/coach-applications",
    badge: "3",
  },
  { icon: <Bell className="h-4 w-4" />, label: "Notifications", href: "/receptionist/notifications", badge: "1" },
]

interface ReceptionistStats {
  bookingsToday: number
  upcomingBookings: number
  pendingCoachApplications: number
  activeCourts: number
}

export default function ReceptionistDashboard() {
  const [stats, setStats] = useState<ReceptionistStats>({
    bookingsToday: 0,
    upcomingBookings: 0,
    pendingCoachApplications: 0,
    activeCourts: 0,
  })
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState("Receptionist")
  const [userEmail, setUserEmail] = useState("receptionist@example.com")
  const [userRole, setUserRole] = useState("ROLE_RECEPTIONIST")
  const router = useRouter()

  useEffect(() => {
    const storedUserName = localStorage.getItem("userName")
    const storedUserEmail = localStorage.getItem("userEmail")
    const storedUserRole = localStorage.getItem("userRole")

    if (storedUserName) setUserName(storedUserName)
    if (storedUserEmail) setUserEmail(storedUserEmail)
    if (storedUserRole) setUserRole(storedUserRole)

    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const response = await fetch("/api/receptionist/dashboard/stats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setStats(data)
      } else {
        console.error("Failed to fetch receptionist stats:", await response.text())
      }
    } catch (error) {
      console.error("Error fetching receptionist dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["ROLE_RECEPTIONIST"]}>
        <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute allowedRoles={["ROLE_RECEPTIONIST"]}>
      <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
        <div className="space-y-6">
          <h1 className="text-3xl font-bold text-gray-900">Receptionist Dashboard</h1>
          <p className="text-gray-600">Manage daily operations, bookings, and coach applications.</p>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Bookings Today</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.bookingsToday}</div>
                <p className="text-xs text-muted-foreground">Confirmed sessions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Upcoming Bookings</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{stats.upcomingBookings}</div>
                <p className="text-xs text-muted-foreground">Scheduled for future</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">New Coach Applications</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">{stats.pendingCoachApplications}</div>
                <p className="text-xs text-muted-foreground">Awaiting document processing</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Courts</CardTitle>
                <MapPin className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{stats.activeCourts}</div>
                <p className="text-xs text-muted-foreground">Currently available</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => router.push("/receptionist/bookings")}
            >
              <CardHeader>
                <CardTitle>Manage Bookings</CardTitle>
                <p className="text-sm text-gray-600">Create, view, and manage all court and coach bookings.</p>
              </CardHeader>
              <CardContent>
                <Button size="sm">Go to Bookings</Button>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => router.push("/receptionist/coach-applications")}
            >
              <CardHeader>
                <CardTitle>Process Coach Applications</CardTitle>
                <p className="text-sm text-gray-600">Receive and process documents for new coach applications.</p>
              </CardHeader>
              <CardContent>
                <Button size="sm" variant="outline">
                  Review Applications
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
