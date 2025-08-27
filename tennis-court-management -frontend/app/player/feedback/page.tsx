"use client"

import type React from "react"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/components/ui/use-toast"
import { BookOpen, Calendar, MapPin, User, Trophy, CreditCard, Star, FileText } from "lucide-react"
import { useRouter } from "next/navigation"

const sidebarItems = [
  { icon: <BookOpen className="h-4 w-4" />, label: "Dashboard", href: "/player/dashboard" },
  { icon: <Calendar className="h-4 w-4" />, label: "My Bookings", href: "/player/bookings", badge: "3" },
  { icon: <MapPin className="h-4 w-4" />, label: "Courts", href: "/player/courts" },
  { icon: <User className="h-4 w-4" />, label: "Coaches", href: "/player/coaches" },
  { icon: <Trophy className="h-4 w-4" />, label: "Tournaments", href: "/player/tournaments", badge: "2" },
  { icon: <CreditCard className="h-4 w-4" />, label: "Payments", href: "/player/payments" },
  { icon: <Star className="h-4 w-4" />, label: "Feedback", href: "/player/feedback" },
  { icon: <FileText className="h-4 w-4" />, label: "Coach Application", href: "/player/coach-application" },
]

interface Booking {
  id: number
  courtName: string
  coachName?: string
  startTime: string
}

export default function PlayerFeedbackPage() {
  const [feedbackType, setFeedbackType] = useState("")
  const [bookingId, setBookingId] = useState<string | null>(null)
  const [rating, setRating] = useState<number | null>(null)
  const [comments, setComments] = useState("")
  const [loading, setLoading] = useState(false)
  const [bookings, setBookings] = useState<Booking[]>([])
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

    fetchCompletedBookings()
  }, [])

  const fetchCompletedBookings = async () => {
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      // Assuming an API endpoint to get completed bookings for feedback
      const response = await fetch("/api/player/bookings/completed", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setBookings(data.content || data)
      } else {
        console.error("Failed to fetch completed bookings:", await response.text())
      }
    } catch (error) {
      console.error("Error fetching completed bookings:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const feedbackPayload = {
        feedbackType,
        bookingId: bookingId ? Number.parseInt(bookingId) : null,
        rating,
        comments,
      }

      const response = await fetch("/api/player/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(feedbackPayload),
      })

      if (response.ok) {
        toast({
          title: "Feedback Submitted!",
          description: "Thank you for your valuable feedback.",
        })
        // Reset form
        setFeedbackType("")
        setBookingId(null)
        setRating(null)
        setComments("")
      } else {
        const errorData = await response.text()
        toast({
          title: "Error",
          description: `Failed to submit feedback: ${errorData}`,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error submitting feedback:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <ProtectedRoute allowedRoles={["ROLE_PLAYER"]}>
      <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
        <div className="space-y-6">
          <h1 className="text-3xl font-bold text-gray-900">Submit Feedback</h1>
          <p className="text-gray-600">Help us improve by sharing your experience.</p>

          <Card>
            <CardHeader>
              <CardTitle>Your Feedback</CardTitle>
              <CardDescription>Provide feedback on a booking, coach, or general experience.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="feedbackType">Feedback Type</Label>
                  <Select value={feedbackType} onValueChange={setFeedbackType} required>
                    <SelectTrigger id="feedbackType">
                      <SelectValue placeholder="Select feedback type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BOOKING">Booking Experience</SelectItem>
                      <SelectItem value="COACH">Coach Performance</SelectItem>
                      <SelectItem value="COURT">Court Condition</SelectItem>
                      <SelectItem value="GENERAL">General Feedback</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {feedbackType === "BOOKING" || feedbackType === "COACH" || feedbackType === "COURT" ? (
                  <div className="space-y-2">
                    <Label htmlFor="bookingId">Select Related Booking</Label>
                    <Select value={bookingId || ""} onValueChange={setBookingId}>
                      <SelectTrigger id="bookingId">
                        <SelectValue placeholder="Select a completed booking (optional)" />
                      </SelectTrigger>
                      <SelectContent>
                        {bookings.map((booking) => (
                          <SelectItem key={booking.id} value={String(booking.id)}>
                            {booking.courtName} - {new Date(booking.startTime).toLocaleString()}
                            {booking.coachName && ` (Coach: ${booking.coachName})`}
                          </SelectItem>
                        ))}
                        {bookings.length === 0 && (
                          <SelectItem value="" disabled>
                            No completed bookings available
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                ) : null}

                <div className="space-y-2">
                  <Label htmlFor="rating">Rating (1-5 Stars)</Label>
                  <Select
                    value={rating ? String(rating) : ""}
                    onValueChange={(value) => setRating(Number.parseInt(value))}
                    required
                  >
                    <SelectTrigger id="rating">
                      <SelectValue placeholder="Select a rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 Star</SelectItem>
                      <SelectItem value="2">2 Stars</SelectItem>
                      <SelectItem value="3">3 Stars</SelectItem>
                      <SelectItem value="4">4 Stars</SelectItem>
                      <SelectItem value="5">5 Stars</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="comments">Comments</Label>
                  <Textarea
                    id="comments"
                    placeholder="Share your detailed feedback here..."
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    rows={5}
                    required
                  />
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Submitting..." : "Submit Feedback"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
