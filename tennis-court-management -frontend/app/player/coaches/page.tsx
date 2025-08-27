"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, UserIcon, Calendar, BookOpen, MapPin, Trophy, CreditCard, Star, FileText } from "lucide-react"
import { useRouter } from "next/navigation"

const sidebarItems = [
  { icon: <BookOpen className="h-4 w-4" />, label: "Dashboard", href: "/player/dashboard" },
  { icon: <Calendar className="h-4 w-4" />, label: "My Bookings", href: "/player/bookings", badge: "3" },
  { icon: <MapPin className="h-4 w-4" />, label: "Courts", href: "/player/courts" },
  { icon: <UserIcon className="h-4 w-4" />, label: "Coaches", href: "/player/coaches" },
  { icon: <Trophy className="h-4 w-4" />, label: "Tournaments", href: "/player/tournaments", badge: "2" },
  { icon: <CreditCard className="h-4 w-4" />, label: "Payments", href: "/player/payments" },
  { icon: <Star className="h-4 w-4" />, label: "Feedback", href: "/player/feedback" },
  { icon: <FileText className="h-4 w-4" />, label: "Coach Application", href: "/player/coach-application" },
]

interface Coach {
  id: number
  firstName: string
  lastName: string
  email: string
  phoneNumber: string
  coachingSpecialty: string
  yearsOfExperience: number
  hourlyRate: number
  bio: string
  profilePictureUrl?: string
}

export default function PlayerCoachesPage() {
  const [coaches, setCoaches] = useState<Coach[]>([])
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

    fetchCoaches()
  }, [searchQuery])

  const fetchCoaches = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const url = searchQuery ? `/api/public/coaches/search?query=${searchQuery}` : "/api/public/coaches"
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setCoaches(data.content || data) // Adjust based on backend response (Page or List)
      } else {
        console.error("Failed to fetch coaches:", await response.text())
      }
    } catch (error) {
      console.error("Error fetching coaches:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleBookCoach = (coachId: number) => {
    router.push(`/player/bookings/new?coachId=${coachId}`)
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
          <h1 className="text-3xl font-bold text-gray-900">Find a Coach</h1>
          <p className="text-gray-600">Browse our certified coaches and book a private lesson.</p>

          <Card>
            <CardHeader>
              <CardTitle>All Coaches</CardTitle>
              <CardDescription>Search for coaches by name or specialty.</CardDescription>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search coaches..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-full md:w-80"
                />
              </div>
            </CardHeader>
            <CardContent>
              {coaches.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Specialty</TableHead>
                        <TableHead>Experience</TableHead>
                        <TableHead>Hourly Rate</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {coaches.map((coach) => (
                        <TableRow key={coach.id}>
                          <TableCell className="font-medium">
                            {coach.firstName} {coach.lastName}
                          </TableCell>
                          <TableCell>{coach.coachingSpecialty}</TableCell>
                          <TableCell>{coach.yearsOfExperience} years</TableCell>
                          <TableCell>${coach.hourlyRate.toFixed(2)}</TableCell>
                          <TableCell className="text-right">
                            <Button size="sm" onClick={() => handleBookCoach(coach.id)}>
                              Book Lesson
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <UserIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No coaches found</h3>
                  <p className="text-gray-600">Try adjusting your search or check back later.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
