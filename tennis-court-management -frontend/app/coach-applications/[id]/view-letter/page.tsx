"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, FileText } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "@/components/ui/use-toast"

interface CoachApplication {
  id: number
  applicantName: string
  signedLetterUrl?: string
  status: string
}

export default function ViewSignedLetterPage({ params }: { params: { id: string } }) {
  const applicationId = params.id
  const [application, setApplication] = useState<CoachApplication | null>(null)
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState("User")
  const [userEmail, setUserEmail] = useState("user@example.com")
  const [userRole, setUserRole] = useState("ROLE_PLAYER") // Default, will be updated

  const router = useRouter()

  useEffect(() => {
    const storedUserName = localStorage.getItem("userName")
    const storedUserEmail = localStorage.getItem("userEmail")
    const storedUserRole = localStorage.getItem("userRole")

    if (storedUserName) setUserName(storedUserName)
    if (storedUserEmail) setUserEmail(storedUserEmail)
    if (storedUserRole) setUserRole(storedUserRole)

    fetchApplicationDetails()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applicationId])

  const fetchApplicationDetails = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      // Make sure token is sent in Authorization header
      const response = await fetch(`/api/coach-applications/${applicationId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        setApplication(data)
      } else if (response.status === 404) {
        toast({
          title: "Not Found",
          description: "Coach application not found.",
          variant: "destructive",
        })
        router.push("/player/coach-application") // Redirect if not found
      } else if (response.status === 401) {
        toast({
          title: "Unauthorized",
          description: "Please login again.",
          variant: "destructive",
        })
        router.push("/login")
      } else {
        const errorText = await response.text()
        console.error("Failed to fetch application details:", errorText)
        toast({
          title: "Error",
          description: "Failed to load application details.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching application details:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["ROLE_PLAYER", "ROLE_ADMIN"]}>
        <DashboardLayout
          sidebarItems={[]}
          userRole={userRole}
          userName={userName}
          userEmail={userEmail}
        >
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  if (!application || !application.signedLetterUrl) {
    return (
      <ProtectedRoute allowedRoles={["ROLE_PLAYER", "ROLE_ADMIN"]}>
        <DashboardLayout
          sidebarItems={[]}
          userRole={userRole}
          userName={userName}
          userEmail={userEmail}
        >
          <div className="text-center py-8">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No Signed Letter Available
            </h3>
            <p className="text-gray-600 mb-4">
              The signed letter for this application is not yet available or the
              application is not approved.
            </p>
            <Button onClick={() => router.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Button>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute allowedRoles={["ROLE_PLAYER", "ROLE_ADMIN"]}>
      <DashboardLayout
        sidebarItems={[]}
        userRole={userRole}
        userName={userName}
        userEmail={userEmail}
      >
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">Signed Coach Letter</h1>
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Applications
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Letter for {application.applicantName}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="aspect-video w-full overflow-hidden rounded-lg border bg-gray-100">
                <iframe
                  src={application.signedLetterUrl}
                  width="100%"
                  height="600px"
                  style={{ border: "none" }}
                  title={`Signed letter for ${application.applicantName}`}
                >
                  This browser does not support PDFs. Please download the PDF to view
                  it:{" "}
                  <a href={application.signedLetterUrl} download>
                    Download PDF
                  </a>
                </iframe>
              </div>
              <div className="mt-4 text-center">
                <a
                  href={application.signedLetterUrl}
                  download
                  className="inline-flex items-center text-blue-600 hover:underline"
                >
                  <FileText className="mr-2 h-4 w-4" />
                  Download Signed Letter
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
