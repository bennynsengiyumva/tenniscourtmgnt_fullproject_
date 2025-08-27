"use client"

import { Badge } from "@/components/ui/badge"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  BookOpen,
  Calendar,
  User,
  CreditCard,
  Star,
  Clock,
  DollarSign,
  Users,
  BarChart,
  MessageSquare,
} from "lucide-react"
import { useRouter } from "next/navigation"

const sidebarItems = [
  { icon: <BookOpen className="h-4 w-4" />, label: "Dashboard", href: "/coach/dashboard" },
  { icon: <Calendar className="h-4 w-4" />, label: "My Schedule", href: "/coach/schedule" },
  { icon: <Users className="h-4 w-4" />, label: "My Players", href: "/coach/players" },
  { icon: <Star className="h-4 w-4" />, label: "Feedback", href: "/coach/feedback" },
  { icon: <DollarSign className="h-4 w-4" />, label: "Earnings", href: "/coach/earnings" },
  { icon: <MessageSquare className="h-4 w-4" />, label: "Notifications", href: "/coach/notifications", badge: "5" },
]

interface CoachStats {
  totalSessions: number
  upcomingSessions: number
  completedSessions: number
  totalEarnings: number
  averageRating: number
  playersCoached: number
}

interface UpcomingSession {
  id: number
  playerName: string
  courtName: string
  date: string
  time: string
  status: string
}

export default function CoachDashboard() {
  const [stats, setStats] = useState<CoachStats>({
    totalSessions: 0,
    upcomingSessions: 0,
    completedSessions: 0,
    totalEarnings: 0,
    averageRating: 0,
    playersCoached: 0,
  })
  const [upcomingSessions, setUpcomingSessions] = useState<UpcomingSession[]>([])
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState("Coach")
  const [userEmail, setUserEmail] = useState("coach@example.com")
  const [userRole, setUserRole] = useState("ROLE_COACH")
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

      // Fetch coach stats
      const statsResponse = await fetch("/api/coach/dashboard/stats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setStats(statsData)
      } else {
        console.error("Failed to fetch coach stats:", await statsResponse.text())
      }

      // Fetch upcoming sessions
      const sessionsResponse = await fetch("/api/coach/dashboard/upcoming-sessions", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (sessionsResponse.ok) {
        const sessionsData = await sessionsResponse.json()
        setUpcomingSessions(sessionsData)
      } else {
        console.error("Failed to fetch upcoming sessions:", await sessionsResponse.text())
      }
    } catch (error) {
      console.error("Error fetching coach dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["ROLE_COACH"]}>
        <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute allowedRoles={["ROLE_COACH"]}>
      <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
        <div className="space-y-6">
          {/* Welcome Section */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Welcome back, {userName.split(" ")[0]}!</h1>
              <p className="text-gray-600">Here's an overview of your coaching activity.</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => router.push("/coach/schedule")}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">View Schedule</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">Manage your upcoming sessions</p>
                <Button size="sm" className="mt-2">
                  Go to Schedule
                </Button>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => router.push("/coach/players")}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">My Players</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">View and manage your player list</p>
                <Button size="sm" variant="outline" className="mt-2 bg-transparent">
                  View Players
                </Button>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => router.push("/coach/feedback")}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Player Feedback</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">Review feedback from your sessions</p>
                <Button size="sm" variant="outline" className="mt-2 bg-transparent">
                  View Feedback
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalSessions}</div>
                <p className="text-xs text-muted-foreground">All time coaching sessions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Upcoming</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{stats.upcomingSessions}</div>
                <p className="text-xs text-muted-foreground">Sessions scheduled</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed</CardTitle>
                <BarChart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{stats.completedSessions}</div>
                <p className="text-xs text-muted-foreground">Sessions completed</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">${stats.totalEarnings.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Lifetime earnings</p>
              </CardContent>
            </Card>
          </div>

          {/* Upcoming Sessions */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Upcoming Sessions</CardTitle>
                  <p className="text-sm text-gray-600">Your scheduled coaching sessions</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => router.push("/coach/schedule")}>
                  View All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {upcomingSessions.length > 0 ? (
                <div className="space-y-4">
                  {upcomingSessions.map((session) => (
                    <div key={session.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <User className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold">{session.playerName}</h4>
                          <p className="text-sm text-gray-600">
                            {session.date} at {session.time} on {session.courtName}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className="bg-green-100 text-green-800">Confirmed</Badge>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => router.push(`/coach/sessions/${session.id}`)}
                        >
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No upcoming sessions</h3>
                  <p className="text-gray-600 mb-4">You're all caught up!</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Coach Performance */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Performance Overview</CardTitle>
                <p className="text-sm text-gray-600">Your key coaching metrics</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Average Rating</span>
                  <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                    {stats.averageRating.toFixed(1)} / 5.0
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Players Coached</span>
                  <span className="font-semibold">{stats.playersCoached}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Hours This Month</span>
                  <span className="font-semibold">32h</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Availability Status</CardTitle>
                <p className="text-sm text-gray-600">Manage your availability for bookings</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Current Status</span>
                  <Badge className="bg-green-100 text-green-800">Available</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Next Available Slot</span>
                  <span className="font-semibold">Tomorrow, 10:00 AM</span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full mt-4 bg-transparent"
                  onClick={() => router.push("/coach/schedule")}
                >
                  Update Availability
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
