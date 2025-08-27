"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar, Users, MapPin, Clock, Bell } from "lucide-react"
import { useRouter } from "next/navigation"

const sidebarItems = [
  { icon: <Calendar className="h-4 w-4" />, label: "Dashboard", href: "/scheduling/dashboard" },
  { icon: <MapPin className="h-4 w-4" />, label: "Court Schedule", href: "/scheduling/courts" },
  { icon: <Users className="h-4 w-4" />, label: "Coach Schedule", href: "/scheduling/coaches" },
  { icon: <Clock className="h-4 w-4" />, label: "Bookings", href: "/scheduling/bookings" },
  { icon: <Bell className="h-4 w-4" />, label: "Notifications", href: "/scheduling/notifications", badge: "2" },
]

interface SchedulingStats {
  totalBookingsToday: number
  upcomingBookings: number
  availableCourts: number
  availableCoaches: number
}

export default function SchedulingDashboard() {
  const [stats, setStats] = useState<SchedulingStats>({
    totalBookingsToday: 0,
    upcomingBookings: 0,
    availableCourts: 0,
    availableCoaches: 0,
  })
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState("Scheduling Staff")
  const [userEmail, setUserEmail] = useState("scheduling@example.com")
  const [userRole, setUserRole] = useState("ROLE_SCHEDULING_STAFF")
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

      const response = await fetch("/api/scheduling/dashboard/stats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setStats(data)
      } else {
        console.error("Failed to fetch scheduling stats:", await response.text())
      }
    } catch (error) {
      console.error("Error fetching scheduling dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["ROLE_SCHEDULING_STAFF"]}>
        <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600"></div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute allowedRoles={["ROLE_SCHEDULING_STAFF"]}>
      <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
        <div className="space-y-6">
          <h1 className="text-3xl font-bold text-gray-900">Scheduling Dashboard</h1>
          <p className="text-gray-600">Manage court and coach schedules, and oversee bookings.</p>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Bookings Today</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalBookingsToday}</div>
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
                <CardTitle className="text-sm font-medium">Available Courts</CardTitle>
                <MapPin className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{stats.availableCourts}</div>
                <p className="text-xs text-muted-foreground">Ready for booking</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Available Coaches</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">{stats.availableCoaches}</div>
                <p className="text-xs text-muted-foreground">Ready for sessions</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => router.push("/scheduling/courts")}
            >
              <CardHeader>
                <CardTitle>Manage Court Schedule</CardTitle>
                <p className="text-sm text-gray-600">View and adjust court availability.</p>
              </CardHeader>
              <CardContent>
                <Button size="sm">Go to Court Schedule</Button>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => router.push("/scheduling/bookings")}
            >
              <CardHeader>
                <CardTitle>View All Bookings</CardTitle>
                <p className="text-sm text-gray-600">Access and manage all court and coach bookings.</p>
              </CardHeader>
              <CardContent>
                <Button size="sm" variant="outline">
                  View Bookings
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
