"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, MapPin, Calendar, DollarSign, Clock, FileText, Trophy } from "lucide-react"
import { useRouter } from "next/navigation"

const sidebarItems = [
  { icon: <Users className="h-4 w-4" />, label: "Dashboard", href: "/admin/dashboard" },
  { icon: <Users className="h-4 w-4" />, label: "Users", href: "/admin/users" },
  { icon: <MapPin className="h-4 w-4" />, label: "Courts", href: "/admin/courts" },
  { icon: <Calendar className="h-4 w-4" />, label: "Bookings", href: "/admin/bookings" },
  { icon: <DollarSign className="h-4 w-4" />, label: "Payments", href: "/admin/payments" },
  { icon: <Trophy className="h-4 w-4" />, label: "Tournaments", href: "/admin/tournaments" },
  { icon: <FileText className="h-4 w-4" />, label: "Coach Applications", href: "/admin/coach-applications" },
]

interface AdminStats {
  totalUsers: number
  totalCoaches: number
  totalPlayers: number
  totalBookings: number
  totalCourts: number
  activeCourts: number
  courtsNeedingMaintenance: number
  totalRevenue: number
  pendingPayments: number
  completedPayments: number
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalCoaches: 0,
    totalPlayers: 0,
    totalBookings: 0,
    totalCourts: 0,
    activeCourts: 0,
    courtsNeedingMaintenance: 0,
    totalRevenue: 0,
    pendingPayments: 0,
    completedPayments: 0,
  })
  const [recentBookings, setRecentBookings] = useState([]) // You'll need to define a type for this
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState("Admin")
  const [userEmail, setUserEmail] = useState("admin@example.com")
  const [userRole, setUserRole] = useState("ROLE_ADMIN")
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

      // Fetch admin stats
      const statsResponse = await fetch("/api/admin/dashboard/stats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setStats(statsData)
      } else {
        console.error("Failed to fetch admin stats:", await statsResponse.text())
      }

      // Fetch recent bookings
      const recentBookingsResponse = await fetch("/api/admin/dashboard/recent-bookings", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (recentBookingsResponse.ok) {
        const bookingsData = await recentBookingsResponse.json()
        setRecentBookings(bookingsData.content || bookingsData) // Adjust based on backend response
      } else {
        console.error("Failed to fetch recent bookings:", await recentBookingsResponse.text())
      }
    } catch (error) {
      console.error("Error fetching admin dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["ROLE_ADMIN"]}>
        <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute allowedRoles={["ROLE_ADMIN"]}>
      <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
        <div className="space-y-6">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600">Comprehensive overview of the tennis court management system.</p>

          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalUsers}</div>
                <p className="text-xs text-muted-foreground">Registered accounts</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{stats.totalBookings}</div>
                <p className="text-xs text-muted-foreground">All time bookings</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">${stats.totalRevenue.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Lifetime earnings</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Courts</CardTitle>
                <MapPin className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">
                  {stats.activeCourts} / {stats.totalCourts}
                </div>
                <p className="text-xs text-muted-foreground">Currently available</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Stats - More detailed */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>User Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span>Players</span>
                  <span className="font-semibold">{stats.totalPlayers}</span>
                </div>
                <div className="flex justify-between">
                  <span>Coaches</span>
                  <span className="font-semibold">{stats.totalCoaches}</span>
                </div>
                <div className="flex justify-between">
                  <span>Staff</span>
                  <span className="font-semibold">{stats.totalUsers - stats.totalPlayers - stats.totalCoaches}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Court Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span>Total Courts</span>
                  <span className="font-semibold">{stats.totalCourts}</span>
                </div>
                <div className="flex justify-between">
                  <span>Active Courts</span>
                  <span className="font-semibold text-green-600">{stats.activeCourts}</span>
                </div>
                <div className="flex justify-between">
                  <span>Needing Maintenance</span>
                  <span className="font-semibold text-red-600">{stats.courtsNeedingMaintenance}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span>Completed Payments</span>
                  <span className="font-semibold text-green-600">{stats.completedPayments}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pending Payments</span>
                  <span className="font-semibold text-yellow-600">{stats.pendingPayments}</span>
                </div>
                <div className="flex justify-between">
                  <span>Refunded Payments</span>
                  <span className="font-semibold text-red-600">0</span> {/* Assuming no direct stat for this yet */}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Recent Bookings</CardTitle>
                <Button size="sm" variant="outline" onClick={() => router.push("/admin/bookings")}>
                  View All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {recentBookings.length > 0 ? (
                <div className="space-y-4">
                  {recentBookings.map((booking: any) => (
                    <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                          <Calendar className="h-5 w-5 text-gray-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold">Booking #{booking.id}</h4>
                          <p className="text-sm text-gray-600">
                            {booking.player?.firstName} {booking.player?.lastName} - {booking.court?.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(booking.startTime).toLocaleString()} -{" "}
                            {new Date(booking.endTime).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {/* Assuming Badge component is imported */}
                        <div className={`badge ${booking.status === "CONFIRMED" ? "default" : "secondary"}`}>
                          {booking.status}
                        </div>
                        <Button size="sm" variant="outline">
                          Details
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No recent bookings</h3>
                  <p className="text-gray-600">All quiet on the booking front.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
