"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, MapPin, Calendar, Trophy, CreditCard, Star, FileText, BookOpen, Clock } from "lucide-react"
import { useRouter } from "next/navigation"

const sidebarItems = [
  { icon: <BookOpen className="h-4 w-4" />, label: "Dashboard", href: "/player/dashboard" },
  { icon: <Calendar className="h-4 w-4" />, label: "My Bookings", href: "/player/bookings" },
  { icon: <MapPin className="h-4 w-4" />, label: "Courts", href: "/player/courts" },
  { icon: <Users className="h-4 w-4" />, label: "Coaches", href: "/player/coaches" },
  { icon: <Trophy className="h-4 w-4" />, label: "Tournaments", href: "/player/tournaments" },
  { icon: <CreditCard className="h-4 w-4" />, label: "Payments", href: "/player/payments" },
  { icon: <Star className="h-4 w-4" />, label: "Feedback", href: "/player/feedback" },
  { icon: <FileText className="h-4 w-4" />, label: "Coach Application", href: "/player/coach-application" },
]

interface PlayerStats {
  upcomingBookings: number
  totalSpent: number
  averageRating: number
  tournamentsEntered: number
}

interface UpcomingBooking {
  id: number
  courtName: string
  startTime: string
  coachName: string
}

export default function PlayerDashboard() {
  const [stats, setStats] = useState<PlayerStats>({
    upcomingBookings: 0,
    totalSpent: 0,
    averageRating: 0,
    tournamentsEntered: 0,
  })
  const [upcomingBookings, setUpcomingBookings] = useState<UpcomingBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState("Player")
  const [userEmail, setUserEmail] = useState("player@example.com")
  const [userRole, setUserRole] = useState("ROLE_PLAYER")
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

      // Fetch player stats
      const statsResponse = await fetch("/api/player/dashboard/stats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setStats(statsData)
      } else {
        console.error("Failed to fetch player stats:", await statsResponse.text())
      }

      // Fetch upcoming bookings
      const bookingsResponse = await fetch("/api/player/dashboard/upcoming-bookings", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (bookingsResponse.ok) {
        const bookingsData = await bookingsResponse.json()
        setUpcomingBookings(bookingsData)
      } else {
        console.error("Failed to fetch upcoming bookings:", await bookingsResponse.text())
      }
    } catch (error) {
      console.error("Error fetching player dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["ROLE_PLAYER"]}>
        <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute allowedRoles={["ROLE_PLAYER"]}>
      <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
        <div className="space-y-6">
          <h1 className="text-3xl font-bold text-gray-900">Player Dashboard</h1>
          <p className="text-gray-600">Welcome, {userName.split(" ")[0]}! Here's your tennis activity at a glance.</p>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Upcoming Bookings</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{stats.upcomingBookings}</div>
                <p className="text-xs text-muted-foreground">Scheduled sessions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">${stats.totalSpent.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">On court bookings</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{stats.averageRating.toFixed(1)}</div>
                <p className="text-xs text-muted-foreground">Your coach feedback</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Tournaments Entered</CardTitle>
                <Trophy className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">{stats.tournamentsEntered}</div>
                <p className="text-xs text-muted-foreground">Competitions joined</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => router.push("/player/bookings")}
            >
              <CardHeader>
                <CardTitle>Manage Bookings</CardTitle>
                <p className="text-sm text-gray-600">View and manage your upcoming court bookings.</p>
              </CardHeader>
              <CardContent>
                <Button size="sm">Go to Bookings</Button>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => router.push("/player/coach-application")}
            >
              <CardHeader>
                <CardTitle>Become a Coach</CardTitle>
                <p className="text-sm text-gray-600">Apply to become a certified coach at our facility.</p>
              </CardHeader>
              <CardContent>
                <Button size="sm" variant="outline">
                  Submit Application
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Upcoming Bookings */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Upcoming Bookings</CardTitle>
                <Button size="sm" variant="outline" onClick={() => router.push("/player/bookings")}>
                  View All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {upcomingBookings.length > 0 ? (
                <div className="space-y-4">
                  {upcomingBookings.map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                          <Calendar className="h-5 w-5 text-gray-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold">{booking.courtName}</h4>
                          <p className="text-sm text-gray-600">
                            {booking.startTime} - Coach: {booking.coachName}
                          </p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        Details
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No upcoming bookings</h3>
                  <p className="text-gray-600">Schedule a court session today!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
