"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { CalendarIcon, Users, MapPin, Clock, Bell } from "lucide-react"
import { useRouter } from "next/navigation"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

const sidebarItems = [
  { icon: <CalendarIcon className="h-4 w-4" />, label: "Dashboard", href: "/scheduling/dashboard" },
  { icon: <MapPin className="h-4 w-4" />, label: "Court Schedule", href: "/scheduling/courts" },
  { icon: <Users className="h-4 w-4" />, label: "Coach Schedule", href: "/scheduling/coaches" },
  { icon: <Clock className="h-4 w-4" />, label: "Bookings", href: "/scheduling/bookings" },
  { icon: <Bell className="h-4 w-4" />, label: "Notifications", href: "/scheduling/notifications", badge: "2" },
]

interface CourtSchedule {
  courtId: number
  courtName: string
  hourlyRate: number
  bookings: {
    id: number
    startTime: string
    endTime: string
    player: { firstName: string; lastName: string }
    coach?: { firstName: string; lastName: string }
    status: string
  }[]
}

export default function SchedulingCourtsPage() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [courtSchedules, setCourtSchedules] = useState<CourtSchedule[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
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

    if (selectedDate) {
      fetchCourtSchedules(selectedDate)
    }
  }, [selectedDate, searchQuery])

  const fetchCourtSchedules = async (date: Date) => {
    setLoading(true)
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const formattedDate = format(date, "yyyy-MM-dd")
      const url = searchQuery
        ? `/api/scheduling/courts/schedule?date=${formattedDate}&query=${searchQuery}`
        : `/api/scheduling/courts/schedule?date=${formattedDate}`
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setCourtSchedules(data.content || data) // Adjust based on backend response
      } else {
        console.error("Failed to fetch court schedules:", await response.text())
      }
    } catch (error) {
      console.error("Error fetching court schedules:", error)
    } finally {
      setLoading(false)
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
          <h1 className="text-3xl font-bold text-gray-900">Court Schedule Management</h1>
          <p className="text-gray-600">View and manage bookings for all tennis courts.</p>

          <Card>
            <CardHeader>
              <CardTitle>Court Schedules</CardTitle>
              <CardDescription>Select a date and search for courts.</CardDescription>
              <div className="flex flex-col md:flex-row gap-4 mt-4">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full md:w-[280px] justify-start text-left font-normal",
                        !selectedDate && "text-muted-foreground",
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={selectedDate} onSelect={setSelectedDate} initialFocus />
                  </PopoverContent>
                </Popover>
                <Input
                  type="text"
                  placeholder="Search courts by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full md:w-auto"
                />
              </div>
            </CardHeader>
            <CardContent>
              {courtSchedules.length > 0 ? (
                <div className="space-y-8">
                  {courtSchedules.map((courtSchedule) => (
                    <Card key={courtSchedule.courtId}>
                      <CardHeader>
                        <CardTitle>{courtSchedule.courtName}</CardTitle>
                        <CardDescription>Hourly Rate: ${courtSchedule.hourlyRate.toFixed(2)}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        {courtSchedule.bookings.length > 0 ? (
                          <div className="overflow-x-auto">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Time Slot</TableHead>
                                  <TableHead>Player</TableHead>
                                  <TableHead>Coach</TableHead>
                                  <TableHead>Status</TableHead>
                                  <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {courtSchedule.bookings.map((booking) => (
                                  <TableRow key={booking.id}>
                                    <TableCell>
                                      {new Date(booking.startTime).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })}{" "}
                                      -{" "}
                                      {new Date(booking.endTime).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })}
                                    </TableCell>
                                    <TableCell>
                                      {booking.player.firstName} {booking.player.lastName}
                                    </TableCell>
                                    <TableCell>
                                      {booking.coach ? `${booking.coach.firstName} ${booking.coach.lastName}` : "N/A"}
                                    </TableCell>
                                    <TableCell>{getStatusBadge(booking.status)}</TableCell>
                                    <TableCell className="text-right">
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => router.push(`/scheduling/bookings/${booking.id}`)}
                                      >
                                        View Details
                                      </Button>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </div>
                        ) : (
                          <div className="text-center py-4">
                            <p className="text-gray-600">No bookings for this court on the selected date.</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No court schedules found</h3>
                  <p className="text-gray-600">Try adjusting your date or search query.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
