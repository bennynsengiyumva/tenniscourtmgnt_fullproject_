"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  Search,
  Plus,
  Eye,
  XCircle,
  CheckCircle,
  CalendarIcon,
  Users,
  MapPin,
  Clock,
  FileText,
  Bell,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "@/components/ui/use-toast"

const sidebarItems = [
  { icon: <CalendarIcon className="h-4 w-4" />, label: "Dashboard", href: "/receptionist/dashboard" },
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

interface Booking {
  id: number
  court: { name: string }
  player: { firstName: string; lastName: string }
  coach?: { firstName: string; lastName: string }
  startTime: string
  endTime: string
  totalCost: number
  status: string
}

export default function ReceptionistBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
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

    fetchBookings()
  }, [searchQuery])

  const fetchBookings = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const url = searchQuery ? `/api/receptionist/bookings?query=${searchQuery}` : "/api/receptionist/bookings"
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setBookings(data.content || data) // Adjust based on backend response
      } else {
        console.error("Failed to fetch bookings:", await response.text())
      }
    } catch (error) {
      console.error("Error fetching bookings:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateBookingStatus = async (bookingId: number, status: string, reason?: string) => {
    if (!confirm(`Are you sure you want to mark this booking as ${status}?`)) return

    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const payload: { status: string; reason?: string } = { status }
      if (reason) payload.reason = reason

      const response = await fetch(`/api/receptionist/bookings/${bookingId}/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        toast({
          title: "Success!",
          description: `Booking status updated to ${status}.`,
        })
        fetchBookings() // Refresh the list
      } else {
        console.error(`Failed to update booking status to ${status}:`, await response.text())
        toast({
          title: "Error",
          description: `Failed to update booking status to ${status}.`,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error updating booking status:", error)
      toast({
        title: "Error",
        description: "An error occurred while updating booking status.",
        variant: "destructive",
      })
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return <Badge className="bg-green-100 text-green-800">Confirmed</Badge>
      case "PENDING_PAYMENT":
        return <Badge className="bg-yellow-100 text-yellow-800">Pending Payment</Badge>
      case "CANCELLED":
        return <Badge className="bg-red-100 text-red-800">Cancelled</Badge>
      case "COMPLETED":
        return <Badge className="bg-blue-100 text-blue-800">Completed</Badge>
      default:
        return <Badge>{status}</Badge>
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
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">Booking Management</h1>
            <Button onClick={() => router.push("/receptionist/bookings/new")}>
              <Plus className="mr-2 h-4 w-4" />
              Create New Booking
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>All Bookings</CardTitle>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search bookings..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-full md:w-80"
                />
              </div>
            </CardHeader>
            <CardContent>
              {bookings.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Booking ID</TableHead>
                        <TableHead>Player</TableHead>
                        <TableHead>Court</TableHead>
                        <TableHead>Coach</TableHead>
                        <TableHead>Time</TableHead>
                        <TableHead>Cost</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {bookings.map((booking) => (
                        <TableRow key={booking.id}>
                          <TableCell className="font-medium">#{booking.id}</TableCell>
                          <TableCell>
                            {booking.player.firstName} {booking.player.lastName}
                          </TableCell>
                          <TableCell>{booking.court.name}</TableCell>
                          <TableCell>
                            {booking.coach ? `${booking.coach.firstName} ${booking.coach.lastName}` : "N/A"}
                          </TableCell>
                          <TableCell>
                            {new Date(booking.startTime).toLocaleString()} -{" "}
                            {new Date(booking.endTime).toLocaleTimeString()}
                          </TableCell>
                          <TableCell>${booking.totalCost.toFixed(2)}</TableCell>
                          <TableCell>{getStatusBadge(booking.status)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => router.push(`/receptionist/bookings/${booking.id}`)}
                              >
                                <Eye className="h-4 w-4" />
                                <span className="sr-only">View</span>
                              </Button>
                              {booking.status === "CONFIRMED" && (
                                <>
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => handleUpdateBookingStatus(booking.id, "COMPLETED")}
                                  >
                                    <CheckCircle className="h-4 w-4 text-green-600" />
                                    <span className="sr-only">Mark Complete</span>
                                  </Button>
                                  <Button
                                    variant="destructive"
                                    size="icon"
                                    onClick={() =>
                                      handleUpdateBookingStatus(booking.id, "CANCELLED", "Receptionist Cancelled")
                                    }
                                  >
                                    <XCircle className="h-4 w-4" />
                                    <span className="sr-only">Cancel</span>
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-600">No bookings found.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
