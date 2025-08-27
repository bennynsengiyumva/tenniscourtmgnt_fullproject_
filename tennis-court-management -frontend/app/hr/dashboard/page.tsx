"use client"

import { Calendar } from "@/components/ui/calendar"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, Briefcase, FileText, Clock, DollarSign, Bell } from "lucide-react"
import { useRouter } from "next/navigation"

const sidebarItems = [
  { icon: <Users className="h-4 w-4" />, label: "Dashboard", href: "/hr/dashboard" },
  { icon: <FileText className="h-4 w-4" />, label: "Leave Requests", href: "/hr/leave-requests", badge: "7" },
  { icon: <Briefcase className="h-4 w-4" />, label: "Coach Applications", href: "/hr/coach-applications", badge: "2" },
  { icon: <DollarSign className="h-4 w-4" />, label: "Payroll", href: "/hr/payroll" },
  { icon: <Bell className="h-4 w-4" />, label: "Notifications", href: "/hr/notifications", badge: "3" },
]

interface HrStats {
  totalEmployees: number
  pendingLeaveRequests: number
  pendingCoachApplications: number
  upcomingReviews: number
}

export default function HrDashboard() {
  const [stats, setStats] = useState<HrStats>({
    totalEmployees: 0,
    pendingLeaveRequests: 0,
    pendingCoachApplications: 0,
    upcomingReviews: 0,
  })
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState("HR Staff")
  const [userEmail, setUserEmail] = useState("hr@example.com")
  const [userRole, setUserRole] = useState("ROLE_HR_STAFF")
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

      const response = await fetch("/api/hr/dashboard/stats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setStats(data)
      } else {
        console.error("Failed to fetch HR stats:", await response.text())
      }
    } catch (error) {
      console.error("Error fetching HR dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["ROLE_HR_STAFF"]}>
        <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute allowedRoles={["ROLE_HR_STAFF"]}>
      <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
        <div className="space-y-6">
          <h1 className="text-3xl font-bold text-gray-900">HR Dashboard</h1>
          <p className="text-gray-600">Overview of human resources activities.</p>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalEmployees}</div>
                <p className="text-xs text-muted-foreground">All staff and coaches</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Leave Requests</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{stats.pendingLeaveRequests}</div>
                <p className="text-xs text-muted-foreground">Awaiting your approval</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">New Coach Applications</CardTitle>
                <Briefcase className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{stats.pendingCoachApplications}</div>
                <p className="text-xs text-muted-foreground">Awaiting HR review</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Upcoming Reviews</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{stats.upcomingReviews}</div>
                <p className="text-xs text-muted-foreground">Performance reviews due soon</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => router.push("/hr/leave-requests")}
            >
              <CardHeader>
                <CardTitle>Manage Leave Requests</CardTitle>
                <p className="text-sm text-gray-600">Review and approve employee leave requests.</p>
              </CardHeader>
              <CardContent>
                <Button size="sm">View Requests</Button>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => router.push("/hr/coach-applications")}
            >
              <CardHeader>
                <CardTitle>Process Coach Applications</CardTitle>
                <p className="text-sm text-gray-600">Review and sign official coach application letters.</p>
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
