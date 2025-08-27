"use client"

import type React from "react"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Search, Eye, Check, X, FileText, Users, MapPin, Calendar, CreditCard, Trophy } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "@/components/ui/use-toast"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"

const sidebarItems = [
  { icon: <Users className="h-4 w-4" />, label: "Dashboard", href: "/admin/dashboard" },
  { icon: <Users className="h-4 w-4" />, label: "Users", href: "/admin/users" },
  { icon: <MapPin className="h-4 w-4" />, label: "Courts", href: "/admin/courts" },
  { icon: <Calendar className="h-4 w-4" />, label: "Bookings", href: "/admin/bookings" },
  { icon: <CreditCard className="h-4 w-4" />, label: "Payments", href: "/admin/payments" },
  { icon: <Trophy className="h-4 w-4" />, label: "Tournaments", href: "/admin/tournaments" },
  { icon: <FileText className="h-4 w-4" />, label: "Coach Applications", href: "/admin/coach-applications" },
]

interface CoachApplication {
  id: number
  applicantName: string
  email: string
  phoneNumber: string
  coachingSpecialty: string
  yearsOfExperience: number
  coachingCertification: string
  bio: string
  hourlyRate: number
  status: string
  receptionistNotes?: string
  hrNotes?: string
  operationsNotes?: string
  adminNotes?: string
  signedLetterUrl?: string
  createdAt: string
}

export default function AdminCoachApplicationsPage() {
  const [applications, setApplications] = useState<CoachApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [userName, setUserName] = useState("Admin")
  const [userEmail, setUserEmail] = useState("admin@example.com")
  const [userRole, setUserRole] = useState("ROLE_ADMIN")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentApplication, setCurrentApplication] = useState<CoachApplication | null>(null)
  const [adminNotes, setAdminNotes] = useState("")
  const [signedLetterFile, setSignedLetterFile] = useState<File | null>(null)
  const router = useRouter()

  useEffect(() => {
    const storedUserName = localStorage.getItem("userName")
    const storedUserEmail = localStorage.getItem("userEmail")
    const storedUserRole = localStorage.getItem("userRole")

    if (storedUserName) setUserName(storedUserName)
    if (storedUserEmail) setUserEmail(storedUserEmail)
    if (storedUserRole) setUserRole(storedUserRole)

    fetchApplications()
  }, [searchQuery])

  const fetchApplications = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const url = searchQuery ? `/api/admin/coach-applications?query=${searchQuery}` : "/api/admin/coach-applications"
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setApplications(data.content || data) // Adjust based on backend response
      } else {
        console.error("Failed to fetch coach applications:", await response.text())
      }
    } catch (error) {
      console.error("Error fetching coach applications:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDialog = (application: CoachApplication) => {
    setCurrentApplication(application)
    setAdminNotes(application.adminNotes || "")
    setSignedLetterFile(null) // Clear file input
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setCurrentApplication(null)
    setAdminNotes("")
    setSignedLetterFile(null)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSignedLetterFile(e.target.files[0])
    } else {
      setSignedLetterFile(null)
    }
  }

  const handleUpdateStatus = async (status: string) => {
    if (!currentApplication) return

    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const formData = new FormData()
      formData.append("status", status)
      formData.append("notes", adminNotes)
      if (signedLetterFile) {
        formData.append("signedLetter", signedLetterFile)
      }

      const response = await fetch(`/api/admin/coach-applications/${currentApplication.id}/status`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          // "Content-Type": "multipart/form-data" is automatically set by FormData
        },
        body: formData,
      })

      if (response.ok) {
        toast({
          title: "Success!",
          description: `Application status updated to ${status}.`,
        })
        fetchApplications()
        handleCloseDialog()
      } else {
        const errorData = await response.text()
        toast({
          title: "Error",
          description: `Failed to update application status: ${errorData}`,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error updating application status:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      })
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING_RECEPTIONIST_REVIEW":
        return <Badge className="bg-yellow-100 text-yellow-800">Pending Receptionist Review</Badge>
      case "PENDING_HR_REVIEW":
        return <Badge className="bg-orange-100 text-orange-800">Pending HR Review</Badge>
      case "PENDING_OPERATIONS_REVIEW":
        return <Badge className="bg-purple-100 text-purple-800">Pending Operations Review</Badge>
      case "PENDING_ADMIN_APPROVAL":
        return <Badge className="bg-blue-100 text-blue-800">Pending Admin Approval</Badge>
      case "APPROVED":
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>
      case "REJECTED":
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["ROLE_ADMIN"]}>
        <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute allowedRoles={["ROLE_ADMIN"]}>
      <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
        <div className="space-y-6">
          <h1 className="text-3xl font-bold text-gray-900">Coach Applications (Admin)</h1>
          <p className="text-gray-600">Final review and approval of coach applications.</p>

          <Card>
            <CardHeader>
              <CardTitle>Applications Awaiting Admin Approval</CardTitle>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search applications..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-full md:w-80"
                />
              </div>
            </CardHeader>
            <CardContent>
              {applications.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Applicant Name</TableHead>
                        <TableHead>Specialty</TableHead>
                        <TableHead>Experience</TableHead>
                        <TableHead>Hourly Rate</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {applications.map((app) => (
                        <TableRow key={app.id}>
                          <TableCell className="font-medium">{app.applicantName}</TableCell>
                          <TableCell>{app.coachingSpecialty}</TableCell>
                          <TableCell>{app.yearsOfExperience} yrs</TableCell>
                          <TableCell>${app.hourlyRate.toFixed(2)}</TableCell>
                          <TableCell>{getStatusBadge(app.status)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="outline" size="icon" onClick={() => handleOpenDialog(app)}>
                                <Eye className="h-4 w-4" />
                                <span className="sr-only">View Details</span>
                              </Button>
                              {app.status === "PENDING_ADMIN_APPROVAL" && (
                                <>
                                  <Button
                                    size="icon"
                                    className="bg-green-500 hover:bg-green-600 text-white"
                                    onClick={() => handleUpdateStatus("APPROVED")}
                                  >
                                    <Check className="h-4 w-4" />
                                    <span className="sr-only">Approve</span>
                                  </Button>
                                  <Button
                                    variant="destructive"
                                    size="icon"
                                    onClick={() => handleUpdateStatus("REJECTED")}
                                  >
                                    <X className="h-4 w-4" />
                                    <span className="sr-only">Reject</span>
                                  </Button>
                                </>
                              )}
                              {app.status === "APPROVED" && app.signedLetterUrl && (
                                <Button
                                  variant="outline"
                                  size="icon"
                                  onClick={() => router.push(`/coach-applications/${app.id}/view-letter`)}
                                >
                                  <FileText className="h-4 w-4" />
                                  <span className="sr-only">View Letter</span>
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
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No coach applications found</h3>
                  <p className="text-gray-600">No applications requiring admin approval.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {currentApplication && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Coach Application Details</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Applicant:</Label>
                    <div className="col-span-3">{currentApplication.applicantName}</div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Email:</Label>
                    <div className="col-span-3">{currentApplication.email}</div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Phone:</Label>
                    <div className="col-span-3">{currentApplication.phoneNumber}</div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Specialty:</Label>
                    <div className="col-span-3">{currentApplication.coachingSpecialty}</div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Experience:</Label>
                    <div className="col-span-3">{currentApplication.yearsOfExperience} years</div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Certification:</Label>
                    <div className="col-span-3">{currentApplication.coachingCertification}</div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Hourly Rate:</Label>
                    <div className="col-span-3">${currentApplication.hourlyRate.toFixed(2)}</div>
                  </div>
                  <div className="grid grid-cols-4 items-start gap-4">
                    <Label className="text-right">Bio:</Label>
                    <div className="col-span-3 whitespace-pre-wrap">{currentApplication.bio}</div>
                  </div>
                  {currentApplication.receptionistNotes && (
                    <div className="grid grid-cols-4 items-start gap-4">
                      <Label className="text-right">Receptionist Notes:</Label>
                      <div className="col-span-3 whitespace-pre-wrap text-gray-700 bg-gray-50 p-2 rounded">
                        {currentApplication.receptionistNotes}
                      </div>
                    </div>
                  )}
                  {currentApplication.hrNotes && (
                    <div className="grid grid-cols-4 items-start gap-4">
                      <Label className="text-right">HR Notes:</Label>
                      <div className="col-span-3 whitespace-pre-wrap text-gray-700 bg-gray-50 p-2 rounded">
                        {currentApplication.hrNotes}
                      </div>
                    </div>
                  )}
                  {currentApplication.operationsNotes && (
                    <div className="grid grid-cols-4 items-start gap-4">
                      <Label className="text-right">Operations Notes:</Label>
                      <div className="col-span-3 whitespace-pre-wrap text-gray-700 bg-gray-50 p-2 rounded">
                        {currentApplication.operationsNotes}
                      </div>
                    </div>
                  )}
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="adminNotes" className="text-right">
                      Your Notes:
                    </Label>
                    <Textarea
                      id="adminNotes"
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      className="col-span-3"
                      rows={3}
                      placeholder="Add final approval/rejection notes..."
                    />
                  </div>
                  {currentApplication.status === "PENDING_ADMIN_APPROVAL" && (
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="signedLetter" className="text-right">
                        Signed Letter (PDF)
                      </Label>
                      <Input
                        id="signedLetter"
                        type="file"
                        accept=".pdf"
                        onChange={handleFileChange}
                        className="col-span-3"
                      />
                    </div>
                  )}
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={handleCloseDialog}>
                    Close
                  </Button>
                  {currentApplication.status === "PENDING_ADMIN_APPROVAL" && (
                    <>
                      <Button onClick={() => handleUpdateStatus("APPROVED")} disabled={!signedLetterFile}>
                        Approve & Upload Letter
                      </Button>
                      <Button variant="destructive" onClick={() => handleUpdateStatus("REJECTED")}>
                        Reject Application
                      </Button>
                    </>
                  )}
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
