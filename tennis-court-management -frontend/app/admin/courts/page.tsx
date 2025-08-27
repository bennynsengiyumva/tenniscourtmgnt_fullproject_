"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Search, Plus, Edit, Trash2, MapPin, UserIcon, ToggleLeft, ToggleRight } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "@/components/ui/use-toast"
import { Users, Calendar, CreditCard, Trophy, FileText } from "lucide-react" // Import missing icons

const sidebarItems = [
  { icon: <UserIcon className="h-4 w-4" />, label: "Dashboard", href: "/admin/dashboard" },
  { icon: <Users className="h-4 w-4" />, label: "Users", href: "/admin/users" },
  { icon: <MapPin className="h-4 w-4" />, label: "Courts", href: "/admin/courts" },
  { icon: <Calendar className="h-4 w-4" />, label: "Bookings", href: "/admin/bookings" },
  { icon: <CreditCard className="h-4 w-4" />, label: "Payments", href: "/admin/payments" },
  { icon: <Trophy className="h-4 w-4" />, label: "Tournaments", href: "/admin/tournaments" },
  { icon: <FileText className="h-4 w-4" />, label: "Coach Applications", href: "/admin/coach-applications" },
]

interface Court {
  id: number
  name: string
  surfaceType: string
  isIndoor: boolean
  isLighted: boolean
  hourlyRate: number
  isActive: boolean
  maintenanceNotes?: string
  lastMaintenanceDate?: string
  nextMaintenanceDate?: string
}

export default function AdminCourtsPage() {
  const [courts, setCourts] = useState<Court[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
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

    fetchCourts()
  }, [searchQuery])

  const fetchCourts = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const url = searchQuery ? `/api/admin/courts?query=${searchQuery}` : "/api/admin/courts"
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setCourts(data.content || data) // Assuming backend returns Page object or direct list
      } else {
        console.error("Failed to fetch courts:", await response.text())
      }
    } catch (error) {
      console.error("Error fetching courts:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteCourt = async (courtId: number) => {
    if (!confirm("Are you sure you want to delete this court?")) return

    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const response = await fetch(`/api/admin/courts/${courtId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        toast({
          title: "Success!",
          description: "Court deleted successfully.",
        })
        fetchCourts() // Refresh the list
      } else {
        console.error("Failed to delete court:", await response.text())
        toast({
          title: "Error",
          description: "Failed to delete court.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error deleting court:", error)
      toast({
        title: "Error",
        description: "An error occurred while deleting court.",
        variant: "destructive",
      })
    }
  }

  const handleToggleCourtStatus = async (courtId: number) => {
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const response = await fetch(`/api/admin/courts/${courtId}/toggle-status`, {
        method: "POST", // Assuming POST for toggle action
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        toast({
          title: "Success!",
          description: "Court status toggled successfully.",
        })
        fetchCourts() // Refresh the list
      } else {
        console.error("Failed to toggle court status:", await response.text())
        toast({
          title: "Error",
          description: "Failed to toggle court status.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error toggling court status:", error)
      toast({
        title: "Error",
        description: "An error occurred while toggling court status.",
        variant: "destructive",
      })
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
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">Court Management</h1>
            <Button onClick={() => router.push("/admin/courts/new")}>
              <Plus className="mr-2 h-4 w-4" />
              Add New Court
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>All Courts</CardTitle>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search courts by name or type..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-full md:w-80"
                />
              </div>
            </CardHeader>
            <CardContent>
              {courts.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Surface Type</TableHead>
                        <TableHead>Indoor</TableHead>
                        <TableHead>Lighted</TableHead>
                        <TableHead>Hourly Rate</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {courts.map((court) => (
                        <TableRow key={court.id}>
                          <TableCell className="font-medium">{court.name}</TableCell>
                          <TableCell>{court.surfaceType}</TableCell>
                          <TableCell>{court.isIndoor ? "Yes" : "No"}</TableCell>
                          <TableCell>{court.isLighted ? "Yes" : "No"}</TableCell>
                          <TableCell>${court.hourlyRate.toFixed(2)}</TableCell>
                          <TableCell>
                            <Badge variant={court.isActive ? "default" : "destructive"}>
                              {court.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => router.push(`/admin/courts/${court.id}/edit`)}
                              >
                                <Edit className="h-4 w-4" />
                                <span className="sr-only">Edit</span>
                              </Button>
                              <Button variant="outline" size="icon" onClick={() => handleToggleCourtStatus(court.id)}>
                                {court.isActive ? (
                                  <ToggleLeft className="h-4 w-4" />
                                ) : (
                                  <ToggleRight className="h-4 w-4" />
                                )}
                                <span className="sr-only">{court.isActive ? "Deactivate" : "Activate"}</span>
                              </Button>
                              <Button variant="destructive" size="icon" onClick={() => handleDeleteCourt(court.id)}>
                                <Trash2 className="h-4 w-4" />
                                <span className="sr-only">Delete</span>
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-600">No courts found.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
