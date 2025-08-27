"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Wrench, MapPin, DollarSign, Users, Bell, FileText } from "lucide-react"
import { useRouter } from "next/navigation"

const sidebarItems = [
  { icon: <Wrench className="h-4 w-4" />, label: "Dashboard", href: "/operations/dashboard" },
  { icon: <MapPin className="h-4 w-4" />, label: "Court Maintenance", href: "/operations/maintenance" },
  {
    icon: <FileText className="h-4 w-4" />,
    label: "Coach Applications",
    href: "/operations/coach-applications",
    badge: "1",
  },
  { icon: <DollarSign className="h-4 w-4" />, label: "Expenses", href: "/operations/expenses" },
  { icon: <Users className="h-4 w-4" />, label: "Staff Management", href: "/operations/staff" },
  { icon: <Bell className="h-4 w-4" />, label: "Notifications", href: "/operations/notifications", badge: "4" },
]

interface OperationsStats {
  courtsNeedingMaintenance: number
  totalCourts: number
  pendingCoachApplications: number
  totalExpensesThisMonth: number
}

export default function OperationsDashboard() {
  const [stats, setStats] = useState<OperationsStats>({
    courtsNeedingMaintenance: 0,
    totalCourts: 0,
    pendingCoachApplications: 0,
    totalExpensesThisMonth: 0,
  })
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState("Operations Manager")
  const [userEmail, setUserEmail] = useState("operations@example.com")
  const [userRole, setUserRole] = useState("ROLE_OPERATIONS_MANAGER")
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

      const response = await fetch("/api/operations/dashboard/stats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setStats(data)
      } else {
        console.error("Failed to fetch operations stats:", await response.text())
      }
    } catch (error) {
      console.error("Error fetching operations dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["ROLE_OPERATIONS_MANAGER"]}>
        <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute allowedRoles={["ROLE_OPERATIONS_MANAGER"]}>
      <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
        <div className="space-y-6">
          <h1 className="text-3xl font-bold text-gray-900">Operations Dashboard</h1>
          <p className="text-gray-600">Manage facility maintenance, staff, and operational expenses.</p>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Courts Needing Maintenance</CardTitle>
                <Wrench className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{stats.courtsNeedingMaintenance}</div>
                <p className="text-xs text-muted-foreground">Immediate attention required</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Courts</CardTitle>
                <MapPin className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalCourts}</div>
                <p className="text-xs text-muted-foreground">Total facilities managed</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Coach Applications</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{stats.pendingCoachApplications}</div>
                <p className="text-xs text-muted-foreground">Awaiting operations review</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Expenses This Month</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">
                  ${stats.totalExpensesThisMonth.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">Operational costs</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => router.push("/operations/maintenance")}
            >
              <CardHeader>
                <CardTitle>Manage Court Maintenance</CardTitle>
                <p className="text-sm text-gray-600">Schedule and track maintenance for all courts.</p>
              </CardHeader>
              <CardContent>
                <Button size="sm">View Maintenance</Button>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => router.push("/operations/coach-applications")}
            >
              <CardHeader>
                <CardTitle>Review Coach Applications</CardTitle>
                <p className="text-sm text-gray-600">Sign and finalize coach application letters.</p>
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
