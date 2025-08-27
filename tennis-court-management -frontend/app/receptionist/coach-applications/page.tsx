"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Eye, Check, X, FileText, Calendar, Users, MapPin, Clock, Bell, Download } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "@/components/ui/use-toast"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"

const sidebarItems = [
  { icon: <Calendar className="h-4 w-4" />, label: "Dashboard", href: "/receptionist/dashboard" },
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

interface Player {
  id: number
  email: string
  phoneNumber?: string | null
  firstName: string
  lastName: string
  fullName?: string | null
  // add other player fields if needed
}

interface CoachApplication {
  id: number
  player: Player // nested player object
  certification: string
  experience: string
  documentUrls?: string[]
  status: string
  receptionistNotes?: string
  hrNotes?: string
  operationsNotes?: string
  adminNotes?: string
  createdAt: string
  bio?: string
  hourlyRate?: number
  coachingCertification?: string
}

export default function ReceptionistCoachApplicationsPage() {
  const [applications, setApplications] = useState<CoachApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState("Receptionist")
  const [userEmail, setUserEmail] = useState("receptionist@example.com")
  const [userRole, setUserRole] = useState("ROLE_RECEPTIONIST")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentApplication, setCurrentApplication] = useState<CoachApplication | null>(null)
  const [receptionistNotes, setReceptionistNotes] = useState("")
  const [documentUrlsInput, setDocumentUrlsInput] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("PENDING")
  const router = useRouter()

  useEffect(() => {
    const storedUserName = localStorage.getItem("userName")
    const storedUserEmail = localStorage.getItem("userEmail")
    const storedUserRole = localStorage.getItem("userRole")

    if (storedUserName) setUserName(storedUserName)
    if (storedUserEmail) setUserEmail(storedUserEmail)
    if (storedUserRole) setUserRole(storedUserRole)

    fetchApplications(filterStatus)
  }, [])

  useEffect(() => {
    fetchApplications(filterStatus)
  }, [filterStatus])

  const fetchApplications = async (status: string) => {
    setLoading(true)
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      let url = `http://localhost:8080/api/coach-applications`
      if (status && status !== "ALL") {
        url = `http://localhost:8080/api/coach-applications/status/${status}`
      }

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const data = await response.json()
        setApplications(data.content || data)
      } else {
        console.error("Failed to fetch coach applications:", await response.text())
        toast({ title: "Error", description: "Failed to fetch applications", variant: "destructive" })
      }
    } catch (error) {
      console.error("Error fetching coach applications:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred while fetching applications.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDialog = (application: CoachApplication) => {
    setCurrentApplication(application)
    setReceptionistNotes(application.receptionistNotes || "")
    setDocumentUrlsInput(application.documentUrls ? application.documentUrls.join(", ") : "")
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setCurrentApplication(null)
    setReceptionistNotes("")
    setDocumentUrlsInput("")
  }

  const handleUpdateStatus = async (status: string) => {
    if (!currentApplication) return

    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const response = await fetch(
        `http://localhost:8080/api/receptionist/coach-applications/${currentApplication.id}/status`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status, notes: receptionistNotes }),
        }
      )

      if (response.ok) {
        toast({ title: "Success!", description: `Application status updated to ${status}.` })
        fetchApplications(filterStatus)
        handleCloseDialog()
      } else {
        const errorData = await response.text()
        toast({ title: "Error", description: `Failed to update application status: ${errorData}`, variant: "destructive" })
      }
    } catch (error) {
      console.error("Error updating application status:", error)
      toast({ title: "Error", description: "An unexpected error occurred.", variant: "destructive" })
    }
  }

  const handleUploadDocuments = async () => {
    if (!currentApplication) return
    
    console.log("Upload documents clicked")
    console.log("Current application:", currentApplication)
    console.log("Document URLs input:", documentUrlsInput)
    
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }
      const urlsArray = documentUrlsInput.split(",").map((url) => url.trim()).filter((url) => url.length > 0)

      if (urlsArray.length === 0) {
        toast({ title: "Validation Error", description: "Please enter at least one valid document URL.", variant: "destructive" })
        return
      }

      const response = await fetch(
        `http://localhost:8080/api/coach-applications/${currentApplication.id}/documents`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(urlsArray),
        }
      )

      if (response.ok) {
        const updatedApp = await response.json()
        setCurrentApplication(updatedApp)
        toast({ title: "Success", description: "Documents uploaded successfully." })
        // Refresh applications list
        fetchApplications(filterStatus)
      } else {
        const errorData = await response.text()
        toast({ title: "Error", description: `Failed to upload documents: ${errorData}`, variant: "destructive" })
      }
    } catch (error) {
      console.error("Error uploading documents:", error)
      toast({ title: "Error", description: "An unexpected error occurred while uploading documents.", variant: "destructive" })
    }
  }

  const handleGenerateLetter = async () => {
    console.log("Generate letter clicked")
    console.log("Current application:", currentApplication)
    
    if (!currentApplication) {
      console.log("No current application")
      return
    }
    
    console.log("Document URLs:", currentApplication.documentUrls)
    console.log("Document URLs length:", currentApplication.documentUrls?.length || 0)
    
    try {
      const token = localStorage.getItem("authToken")
      console.log("Token exists:", !!token)
      
      if (!token) {
        console.log("No token found, redirecting to login")
        router.push("/login")
        return
      }

      const url = `http://localhost:8080/api/coach-applications/${currentApplication.id}/generate-letter`
      console.log("Making request to:", url)

      const response = await fetch(url, {
        method: "POST",
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
      })

      console.log("Response status:", response.status)
      console.log("Response ok:", response.ok)

      if (response.ok) {
        const updatedApp = await response.json()
        console.log("Updated application:", updatedApp)
        setCurrentApplication(updatedApp)
        toast({ title: "Success", description: "Official application letter generated." })
        // Refresh applications list
        fetchApplications(filterStatus)
      } else {
        const errorData = await response.text()
        console.log("Error response:", errorData)
        toast({ title: "Error", description: `Failed to generate letter: ${errorData}`, variant: "destructive" })
      }
    } catch (error) {
      console.error("Error generating letter:", error)
      toast({ title: "Error", description: "An unexpected error occurred while generating letter.", variant: "destructive" })
    }
  }

  const handleDownloadSignedLetter = async () => {
    if (!currentApplication) return
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const response = await fetch(
        `http://localhost:8080/api/coach-applications/${currentApplication.id}/signed-letter`,
        {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        }
      )

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.style.display = 'none'
        a.href = url
        a.download = `signed-letter-${currentApplication.id}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        toast({ title: "Success", description: "Signed letter downloaded successfully." })
      } else if (response.status === 404) {
        toast({ title: "Not Available", description: "No signed letter available for this application yet.", variant: "destructive" })
      } else {
        const errorData = await response.text()
        toast({ title: "Error", description: `Failed to download signed letter: ${errorData}`, variant: "destructive" })
      }
    } catch (error) {
      console.error("Error downloading signed letter:", error)
      toast({ title: "Error", description: "An unexpected error occurred while downloading letter.", variant: "destructive" })
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Badge className="bg-yellow-100 text-yellow-800">Pending Review</Badge>
      case "DOCUMENTS_RECEIVED":
        return <Badge className="bg-orange-100 text-orange-800">Documents Received</Badge>
      case "HR_APPROVED":
        return <Badge className="bg-purple-100 text-purple-800">HR Approved</Badge>
      case "OPERATIONS_APPROVED":
        return <Badge className="bg-blue-100 text-blue-800">Operations Approved</Badge>
      case "APPROVED":
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>
      case "REJECTED":
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const renderDialogActions = () => {
    if (!currentApplication) return null

    const status = currentApplication.status
    const hasDocuments = currentApplication.documentUrls && currentApplication.documentUrls.length > 0
    
    console.log("Rendering dialog actions for status:", status)
    console.log("Has documents:", hasDocuments)
    console.log("Document URLs:", currentApplication.documentUrls)

    // For APPROVED applications - only show download button
    if (status === "APPROVED") {
      return (
        <div className="flex flex-wrap gap-2">
          <Button onClick={handleDownloadSignedLetter} className="bg-green-500 hover:bg-green-600 text-white">
            <Download className="h-4 w-4 mr-2" />
            Download Signed Letter
          </Button>
        </div>
      )
    }

    // For DOCUMENTS_RECEIVED status - show document management and processing buttons
    if (status === "DOCUMENTS_RECEIVED") {
      return (
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => handleUpdateStatus("REJECTED")} variant="destructive">
            Reject Application
          </Button>

          <Button onClick={handleUploadDocuments} disabled={documentUrlsInput.trim() === ""} variant="outline">
            Upload Documents
          </Button>

          <Button
            onClick={handleGenerateLetter}
            disabled={!hasDocuments}
            variant="secondary"
          >
            Generate Application Letter
            {!hasDocuments && " (Upload documents first)"}
          </Button>
        </div>
      )
    }

    // For PENDING status - show initial review buttons
    if (status === "PENDING") {
      return (
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => handleUpdateStatus("REJECTED")} variant="destructive">
            Reject Application
          </Button>

          <Button
            onClick={() => handleUpdateStatus("DOCUMENTS_RECEIVED")}
            disabled={receptionistNotes.trim() === ""}
            className="bg-green-500 hover:bg-green-600 text-white"
          >
            Mark as Documents Received
          </Button>

          <Button onClick={handleUploadDocuments} disabled={documentUrlsInput.trim() === ""} variant="outline">
            Upload Documents
          </Button>

          <Button
            onClick={handleGenerateLetter}
            disabled={!hasDocuments}
            variant="secondary"
          >
            Generate Application Letter
            {!hasDocuments && " (Upload documents first)"}
          </Button>
        </div>
      )
    }

    // For other statuses (HR_APPROVED, OPERATIONS_APPROVED, REJECTED) - show view-only or limited actions
    return (
      <div className="flex flex-wrap gap-2">
        {status === "REJECTED" && (
          <Badge variant="destructive" className="px-3 py-1">
            Application has been rejected
          </Badge>
        )}
        {(status === "HR_APPROVED" || status === "OPERATIONS_APPROVED") && (
          <Badge variant="secondary" className="px-3 py-1">
            Application is being processed by other departments
          </Badge>
        )}
      </div>
    )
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
          <h1 className="text-3xl font-bold text-gray-900">Coach Applications</h1>
          <p className="text-gray-600">Review and process new coach applications.</p>

          {/* Filter dropdown */}
          <div className="mb-4 flex items-center gap-2">
            <Label htmlFor="filterStatus">Filter by status:</Label>
            <select
              id="filterStatus"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border rounded px-2 py-1"
            >
              <option value="ALL">All</option>
              <option value="PENDING">Pending Review</option>
              <option value="DOCUMENTS_RECEIVED">Documents Received</option>
              <option value="HR_APPROVED">HR Approved</option>
              <option value="OPERATIONS_APPROVED">Operations Approved</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Applications Awaiting Your Review</CardTitle>
            </CardHeader>
            <CardContent>
              {applications.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Applicant Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Certification</TableHead>
                        <TableHead>Experience</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {applications
                        .filter((app) => filterStatus === "ALL" || app.status === filterStatus)
                        .map((app) => (
                          <TableRow key={app.id}>
                            <TableCell className="font-medium">
                              {app.player.fullName ?? `${app.player.firstName} ${app.player.lastName}`}
                            </TableCell>
                            <TableCell>{app.player.email}</TableCell>
                            <TableCell>{app.certification}</TableCell>
                            <TableCell>{app.experience}</TableCell>
                            <TableCell>{getStatusBadge(app.status)}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button variant="outline" size="icon" onClick={() => handleOpenDialog(app)}>
                                  <Eye className="h-4 w-4" />
                                  <span className="sr-only">View Details</span>
                                </Button>
                                {app.status === "PENDING" && (
                                  <>
                                    <Button
                                      size="icon"
                                      className="bg-green-500 hover:bg-green-600 text-white"
                                      onClick={() => {
                                        setCurrentApplication(app)
                                        handleUpdateStatus("DOCUMENTS_RECEIVED")
                                      }}
                                    >
                                      <Check className="h-4 w-4" />
                                      <span className="sr-only">Approve for Next Step</span>
                                    </Button>
                                    <Button 
                                      variant="destructive" 
                                      size="icon" 
                                      onClick={() => {
                                        setCurrentApplication(app)
                                        handleUpdateStatus("REJECTED")
                                      }}
                                    >
                                      <X className="h-4 w-4" />
                                      <span className="sr-only">Reject</span>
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
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No coach applications found</h3>
                  <p className="text-gray-600">No new applications requiring your review.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Dialog */}
          {currentApplication && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Coach Application Details - {getStatusBadge(currentApplication.status)}</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Applicant:</Label>
                    <div className="col-span-3">
                      {currentApplication.player.fullName ??
                        `${currentApplication.player.firstName} ${currentApplication.player.lastName}`}
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Email:</Label>
                    <div className="col-span-3">{currentApplication.player.email}</div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Phone:</Label>
                    <div className="col-span-3">{currentApplication.player.phoneNumber || "N/A"}</div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Certification:</Label>
                    <div className="col-span-3">{currentApplication.certification}</div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Experience:</Label>
                    <div className="col-span-3">{currentApplication.experience}</div>
                  </div>

                  <div className="grid grid-cols-4 items-start gap-4">
                    <Label className="text-right">Bio:</Label>
                    <div className="col-span-3 whitespace-pre-wrap">{currentApplication.bio || "N/A"}</div>
                  </div>

                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Hourly Rate:</Label>
                    <div className="col-span-3">
                      ${currentApplication.hourlyRate ? currentApplication.hourlyRate.toFixed(2) : "0.00"}
                    </div>
                  </div>

                  {/* Notes textarea - only for certain statuses */}
                  {(currentApplication.status === "PENDING" || currentApplication.status === "DOCUMENTS_RECEIVED") && (
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="receptionistNotes" className="text-right">
                        Your Notes:
                      </Label>
                      <Textarea
                        id="receptionistNotes"
                        value={receptionistNotes}
                        onChange={(e) => setReceptionistNotes(e.target.value)}
                        className="col-span-3"
                        rows={3}
                        placeholder="Add notes for HR/Operations/Admin..."
                      />
                    </div>
                  )}

                  {/* Documents input - only for certain statuses */}
                  {(currentApplication.status === "PENDING" || currentApplication.status === "DOCUMENTS_RECEIVED") && (
                    <div className="grid grid-cols-4 items-center gap-4 mt-4">
                      <Label htmlFor="documentUrls" className="text-right">
                        Document URLs (comma separated):
                      </Label>
                      <Textarea
                        id="documentUrls"
                        value={documentUrlsInput}
                        onChange={(e) => setDocumentUrlsInput(e.target.value)}
                        className="col-span-3"
                        rows={2}
                        placeholder="Enter URLs like https://s3.amazonaws.com/bucket/doc1.pdf, https://..."
                      />
                    </div>
                  )}

                  {/* Uploaded documents list */}
                  {currentApplication.documentUrls && currentApplication.documentUrls.length > 0 && (
                    <div className="grid grid-cols-4 items-start gap-4 mt-2">
                      <Label className="text-right">Uploaded Documents:</Label>
                      <div className="col-span-3 space-y-1">
                        {currentApplication.documentUrls.map((url, idx) => (
                          <a key={idx} href={url} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline block">
                            Document {idx + 1}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Show existing notes for view-only statuses */}
                  {currentApplication.status !== "PENDING" && currentApplication.status !== "DOCUMENTS_RECEIVED" && currentApplication.receptionistNotes && (
                    <div className="grid grid-cols-4 items-start gap-4">
                      <Label className="text-right">Receptionist Notes:</Label>
                      <div className="col-span-3 whitespace-pre-wrap bg-gray-50 p-2 rounded">
                        {currentApplication.receptionistNotes}
                      </div>
                    </div>
                  )}

                  {/* Debug information - Remove this in production */}
                  <div className="grid grid-cols-4 items-start gap-4 mt-4 p-2 bg-yellow-50 rounded">
                    <Label className="text-right">Debug Info:</Label>
                    <div className="col-span-3 text-sm">
                      <div>Status: {currentApplication.status}</div>
                      <div>Has Documents: {currentApplication.documentUrls && currentApplication.documentUrls.length > 0 ? 'Yes' : 'No'}</div>
                      <div>Document Count: {currentApplication.documentUrls?.length || 0}</div>
                      <div>Button Should Be: {!currentApplication.documentUrls || currentApplication.documentUrls.length === 0 ? 'Disabled' : 'Enabled'}</div>
                    </div>
                  </div>
                </div>

                <DialogFooter className="flex flex-col gap-2 sm:flex-row justify-between">
                  {renderDialogActions()}

                  <Button variant="ghost" onClick={handleCloseDialog}>
                    Close
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}