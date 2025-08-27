"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  Search,
  Eye,
  XCircle,
  CalendarIcon,
  BookOpen,
  MapPin,
  User,
  Trophy,
  CreditCard,
  Star,
  FileText,
  Plus,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "@/components/ui/use-toast"

const sidebarItems = [
  { icon: <BookOpen className="h-4 w-4" />, label: "Dashboard", href: "/player/dashboard" },
  { icon: <CalendarIcon className="h-4 w-4" />, label: "My Bookings", href: "/player/bookings", badge: "3" },
  { icon: <MapPin className="h-4 w-4" />, label: "Courts", href: "/player/courts" },
  { icon: <User className="h-4 w-4" />, label: "Coaches", href: "/player/coaches" },
  { icon: <Trophy className="h-4 w-4" />, label: "Tournaments", href: "/player/tournaments", badge: "2" },
  { icon: <CreditCard className="h-4 w-4" />, label: "Payments", href: "/player/payments" },
  { icon: <Star className="h-4 w-4" />, label: "Feedback", href: "/player/feedback" },
  { icon: <FileText className="h-4 w-4" />, label: "Coach Application", href: "/player/coach-application" },
]

interface Booking {
  id: number
  court: { name: string }
  coach?: { firstName: string; lastName: string }
  startTime: string
  endTime: string
  totalCost: number
  status: string
}

export default function PlayerBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [userName, setUserName] = useState("John Doe")
  const [userEmail, setUserEmail] = useState("john.doe@email.com")
  const [userRole, setUserRole] = useState("ROLE_PLAYER")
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

      const url = searchQuery ? `/api/player/bookings?query=${searchQuery}` : "/api/player/bookings"
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setBookings(data.content || data) // Assuming backend returns Page object or direct list
      } else {
        console.error("Failed to fetch bookings:", await response.text())
      }
    } catch (error) {
      console.error("Error fetching bookings:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCancelBooking = async (bookingId: number) => {
    const reason = prompt("Please provide a reason for cancellation:")
    if (!reason) return

    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const response = await fetch(`/api/player/bookings/${bookingId}/cancel`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ reason }),
      })

      if (response.ok) {
        toast({
          title: "Success!",
          description: "Booking cancelled successfully.",
        })
        fetchBookings() // Refresh the list
      } else {
        console.error("Failed to cancel booking:", await response.text())
        toast({
          title: "Error",
          description: "Failed to cancel booking.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error cancelling booking:", error)
      toast({
        title: "Error",
        description: "An error occurred while cancelling booking.",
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
      <ProtectedRoute allowedRoles={["ROLE_PLAYER"]}>
        <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute allowedRoles={["ROLE_PLAYER"]}>
      <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
            <Button onClick={() => router.push("/player/courts")}>
              <Plus className="mr-2 h-4 w-4" />
              Book New Court
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>All My Bookings</CardTitle>
              <CardDescription>View your past, current, and upcoming court and coach bookings.</CardDescription>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search your bookings..."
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
                                onClick={() => router.push(`/player/bookings/${booking.id}`)}
                              >
                                <Eye className="h-4 w-4" />
                                <span className="sr-only">View Details</span>
                              </Button>
                              {booking.status === "CONFIRMED" && (
                                <Button
                                  variant="destructive"
                                  size="icon"
                                  onClick={() => handleCancelBooking(booking.id)}
                                >
                                  <XCircle className="h-4 w-4" />
                                  <span className="sr-only">Cancel Booking</span>
                                </Button>
                              )}
                              {booking.status === "PENDING_PAYMENT" && (
                                <Button size="sm" onClick={() => router.push(`/player/payments/booking/${booking.id}`)}>
                                  Pay Now
                                </Button>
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
                  <CalendarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No bookings found</h3>
                  <p className="text-gray-600 mb-4">It looks like you haven't made any bookings yet.</p>
                  <Button onClick={() => router.push("/player/courts")}>
                    <Plus className="mr-2 h-4 w-4" />
                    Book a Court
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
