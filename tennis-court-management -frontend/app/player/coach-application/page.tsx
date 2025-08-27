"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import ProtectedRoute from "@/components/auth/protected-route"
import DashboardLayout from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/use-toast"
import { FileText, BookOpen, Calendar, MapPin, User, Trophy, CreditCard, Star } from "lucide-react"

const sidebarItems = [
  { icon: <BookOpen className="h-4 w-4" />, label: "Dashboard", href: "/player/dashboard" },
  { icon: <Calendar className="h-4 w-4" />, label: "My Bookings", href: "/player/bookings" },
  { icon: <MapPin className="h-4 w-4" />, label: "Courts", href: "/player/courts" },
  { icon: <User className="h-4 w-4" />, label: "Coaches", href: "/player/coaches" },
  { icon: <Trophy className="h-4 w-4" />, label: "Tournaments", href: "/player/tournaments" },
  { icon: <CreditCard className="h-4 w-4" />, label: "Payments", href: "/player/payments" },
  { icon: <Star className="h-4 w-4" />, label: "Feedback", href: "/player/feedback" },
  { icon: <FileText className="h-4 w-4" />, label: "Coach Application", href: "/player/coach-application" },
]

interface CoachApplicationStatus {
  id: number
  status: string
  certification?: string
  experience?: string
  createdAt?: string
  updatedAt?: string
  letterUrl?: string
  letterBase64?: string
  player?: {
    id: number
    username: string
    fullName: string
  }
}

export default function PlayerCoachApplicationPage() {
  const [certification, setCertification] = useState("")
  const [experience, setExperience] = useState("")
  const [loadingStatus, setLoadingStatus] = useState(false)
  const [loadingSubmit, setLoadingSubmit] = useState(false)
  const [applicationStatus, setApplicationStatus] = useState<CoachApplicationStatus | null>(null)
  const [userName, setUserName] = useState("John Doe")
  const [userEmail, setUserEmail] = useState("john.doe@email.com")
  const [userRole, setUserRole] = useState("ROLE_PLAYER")
  const router = useRouter()

  const fetchApplicationStatus = useCallback(async () => {
    setLoadingStatus(true)
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const response = await fetch("http://localhost:8080/api/coach-applications/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setApplicationStatus(data)
        // Pre-fill form if application exists
        setCertification(data.certification || "")
        setExperience(data.experience || "")
      } else if (response.status === 404) {
        setApplicationStatus(null)
      } else {
        console.error("Failed to fetch application status:", await response.text())
        toast({
          title: "Error",
          description: "Failed to load application status.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching application status:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      })
    } finally {
      setLoadingStatus(false)
    }
  }, [router])

  useEffect(() => {
    const storedUserName = localStorage.getItem("userName")
    const storedUserEmail = localStorage.getItem("userEmail")
    const storedUserRole = localStorage.getItem("userRole")

    if (storedUserName) setUserName(storedUserName)
    if (storedUserEmail) setUserEmail(storedUserEmail)
    if (storedUserRole) setUserRole(storedUserRole)

    fetchApplicationStatus()
  }, [fetchApplicationStatus])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoadingSubmit(true)

    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const applicationData = {
        certification,
        experience,
      }

      const method = applicationStatus ? "PUT" : "POST"
      const url = applicationStatus
        ? `http://localhost:8080/api/coach-applications/${applicationStatus.id}`
        : "http://localhost:8080/api/coach-applications"

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(applicationData),
      })

      if (response.ok) {
        toast({
          title: "Success!",
          description: applicationStatus
            ? "Application updated successfully."
            : "Application submitted successfully.",
        })
        fetchApplicationStatus()
      } else {
        const errorData = await response.text()
        toast({
          title: "Error",
          description: `Failed to submit application: ${errorData}`,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error submitting application:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      })
    } finally {
      setLoadingSubmit(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
      case "DOCUMENTS_RECEIVED":
        return <Badge className="bg-blue-100 text-blue-800">Documents Received</Badge>
      case "UNDER_REVIEW":
        return <Badge className="bg-purple-100 text-purple-800">Under Review</Badge>
      case "APPROVED":
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>
      case "REJECTED":
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  // --- MODIFIED FUNCTION ---
  const handleViewSignedLetter = async () => {
    if (!applicationStatus?.id) {
      toast({
        title: "Error",
        description: "Application ID not found.",
        variant: "destructive",
      })
      return
    }
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const response = await fetch(`http://localhost:8080/api/coach-applications/${applicationStatus.id}/signed-letter`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const blob = await response.blob()
        const fileUrl = window.URL.createObjectURL(blob)
        window.open(fileUrl, '_blank')
        window.URL.revokeObjectURL(fileUrl)
      } else if (response.status === 403) {
        toast({
          title: "Access Denied",
          description: "You do not have permission to view this document.",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Error",
          description: "Failed to retrieve signed letter. Please try again later.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error viewing signed letter:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred while fetching the letter.",
        variant: "destructive",
      })
    }
  }

  if (loadingStatus) {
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
          <h1 className="text-3xl font-bold text-gray-900">Coach Application</h1>
          <p className="text-gray-600">Apply to become a certified tennis coach at our facility.</p>

          <Card>
            <CardHeader>
              <CardTitle>Application Status</CardTitle>
            </CardHeader>
            <CardContent>
              {applicationStatus ? (
                <div className="space-y-4">
                  <p className="text-lg font-semibold">Current Status: {getStatusBadge(applicationStatus.status)}</p>
                  
                  {applicationStatus.createdAt && (
                    <p className="text-sm text-gray-600">
                      <strong>Submitted:</strong> {new Date(applicationStatus.createdAt).toLocaleDateString()}
                    </p>
                  )}
                  
                  {applicationStatus.updatedAt && (
                    <p className="text-sm text-gray-600">
                      <strong>Last Updated:</strong> {new Date(applicationStatus.updatedAt).toLocaleDateString()}
                    </p>
                  )}

                  {applicationStatus.status === "APPROVED" && (
                    <Button onClick={handleViewSignedLetter} className="mt-4">
                      View Signed Letter
                    </Button>
                  )}
                  
                  {applicationStatus.status === "REJECTED" && (
                    <p className="text-red-600 font-medium">
                      Your application has been rejected. Please contact HR for more information.
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-gray-600">
                  You have no pending coach application. Fill out the form below to apply!
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{applicationStatus ? "Update Your Application" : "Submit New Application"}</CardTitle>
              <CardDescription>Provide your coaching details and experience.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="certification">Coaching Certification</Label>
                  <Input
                    id="certification"
                    value={certification}
                    onChange={(e) => setCertification(e.target.value)}
                    placeholder="e.g., PTR Professional 1, USPTA Professional"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="experience">Experience & Background</Label>
                  <Textarea
                    id="experience"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="Describe your tennis playing and coaching experience, achievements, playing level, etc."
                    rows={6}
                    required
                  />
                </div>
                
                <Button type="submit" className="w-full" disabled={loadingSubmit}>
                  {loadingSubmit
                    ? "Submitting..."
                    : applicationStatus
                    ? "Update Application"
                    : "Submit Application"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}