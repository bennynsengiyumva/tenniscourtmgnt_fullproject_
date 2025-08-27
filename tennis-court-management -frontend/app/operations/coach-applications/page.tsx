"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Eye, Check, X, FileText, Wrench, MapPin, DollarSign, Users, Bell, Download, Search } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "@/components/ui/use-toast"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"

// ---------------- Sidebar ----------------
const sidebarItems = [
  { icon: <Wrench className="h-4 w-4" />, label: "Dashboard", href: "/operations/dashboard" },
  { icon: <MapPin className="h-4 w-4" />, label: "Court Maintenance", href: "/operations/maintenance" },
  {
    icon: <FileText className="h-4 w-4" />,
    label: "Coach Applications",
    href: "/operations/coach-applications",
    badge: "!",
  },
  { icon: <DollarSign className="h-4 w-4" />, label: "Expenses", href: "/operations/expenses" },
  { icon: <Users className="h-4 w-4" />, label: "Staff Management", href: "/operations/staff" },
  { icon: <Bell className="h-4 w-4" />, label: "Notifications", href: "/operations/notifications", badge: "4" },
]

// ---------------- Types ----------------
interface Player {
  id: number
  email: string
  phoneNumber?: string | null
  firstName: string
  lastName: string
  fullName?: string | null
}

// Aligning to your Reception side model to keep responses compatible
interface CoachApplication {
  id: number
  player?: Player // some payloads may be flattened; keep optional
  applicantName?: string // for older payloads
  email?: string // fallback
  phoneNumber?: string // fallback
  certification?: string
  experience?: string
  documentUrls?: string[]
  status: ApplicationStatus
  receptionistNotes?: string
  hrNotes?: string
  operationsNotes?: string
  adminNotes?: string
  createdAt: string
  bio?: string
  hourlyRate?: number
  coachingCertification?: string
  coachingSpecialty?: string
  yearsOfExperience?: number
}

type ApplicationStatus =
  | "PENDING"
  | "ALL"
  | "DOCUMENTS_RECEIVED"
  | "HR_APPROVED"
  | "OPERATIONS_APPROVED"
  | "APPROVED"
  | "REJECTED"

// ---------------- Component ----------------
export default function OperationsCoachApplicationsPage() {
  const [applications, setApplications] = useState<CoachApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<ApplicationStatus>("HR_APPROVED") // Ops queue = HR approved

  const [userName, setUserName] = useState("Operations Manager")
  const [userEmail, setUserEmail] = useState("operations@example.com")
  const [userRole, setUserRole] = useState("ROLE_OPERATIONS_MANAGER")

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentApplication, setCurrentApplication] = useState<CoachApplication | null>(null)

  const router = useRouter()
  const backendBaseUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080"

  // ---------------- Effects ----------------
  useEffect(() => {
    const storedUserName = localStorage.getItem("userName")
    const storedUserEmail = localStorage.getItem("userEmail")
    const storedUserRole = localStorage.getItem("userRole")

    if (storedUserName) setUserName(storedUserName)
    if (storedUserEmail) setUserEmail(storedUserEmail)
    if (storedUserRole) setUserRole(storedUserRole)

    fetchApplications(filterStatus, searchQuery)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    fetchApplications(filterStatus, searchQuery)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus])

  useEffect(() => {
    const handler = setTimeout(() => {
      fetchApplications(filterStatus, searchQuery)
    }, 350)
    return () => clearTimeout(handler)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery])

  // ---------------- Data ----------------
  const fetchApplications = async (status: ApplicationStatus, query: string) => {
    setLoading(true)
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      // Use the SAME endpoint pattern as Reception: /api/coach-applications/status/{status}
      // Default Ops view pulls those waiting on Operations: HR_APPROVED
      const statusForFetch = status === "ALL" ? "ALL" : status
      let url = `${backendBaseUrl}/api/coach-applications`
      if (statusForFetch !== "ALL") {
        url = `${backendBaseUrl}/api/coach-applications/status/${encodeURIComponent(statusForFetch)}`
      }
      if (query.trim()) {
        const sep = url.includes("?") ? "&" : "?"
        url = `${url}${sep}query=${encodeURIComponent(query.trim())}`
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
      toast({ title: "Error", description: "An unexpected error occurred while fetching applications.", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  // ---------------- Actions ----------------
  const handleOpenDialog = (application: CoachApplication) => {
    setCurrentApplication(application)
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setCurrentApplication(null)
  }

  const handleSignAsOperations = async () => {
    if (!currentApplication) return
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const url = `${backendBaseUrl}/api/coach-applications/${currentApplication.id}/sign-operations`
      const response = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        toast({ title: "Signed", description: "Application signed by Operations." })
        await fetchApplications(filterStatus, searchQuery)
        handleCloseDialog()
      } else {
        const errorData = await response.text()
        toast({ title: "Error", description: `Failed to sign: ${errorData}`, variant: "destructive" })
      }
    } catch (error) {
      console.error("Error signing application:", error)
      toast({ title: "Error", description: "An unexpected error occurred while signing.", variant: "destructive" })
    }
  }

  // Optional: Reject support — only if your backend exposes an Ops status endpoint.
  // If you don't have it, hide the button below or wire it later.
  const handleReject = async () => {
    if (!currentApplication) return
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const url = `${backendBaseUrl}/api/operations/coach-applications/${currentApplication.id}/status`
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "REJECTED" }),
      })

      if (response.ok) {
        toast({ title: "Rejected", description: "Application has been rejected." })
        await fetchApplications(filterStatus, searchQuery)
        handleCloseDialog()
      } else {
        const errorData = await response.text()
        toast({
          title: "Reject endpoint missing?",
          description: `Could not update status. Backend said: ${errorData}`,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error rejecting application:", error)
      toast({ title: "Error", description: "An unexpected error occurred while rejecting.", variant: "destructive" })
    }
  }

  const handleDownloadSignedLetter = async (app?: CoachApplication) => {
    const target = app ?? currentApplication
    if (!target) return
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const response = await fetch(
        `${backendBaseUrl}/api/coach-applications/${target.id}/signed-letter`,
        { method: "GET", headers: { Authorization: `Bearer ${token}` } }
      )

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.style.display = "none"
        a.href = url
        a.download = `signed-letter-${target.id}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        toast({ title: "Downloaded", description: "Signed letter downloaded." })
      } else if (response.status === 404) {
        toast({ title: "Not Available", description: "No signed letter available yet.", variant: "destructive" })
      } else {
        const errorData = await response.text()
        toast({ title: "Error", description: `Failed to download: ${errorData}` , variant: "destructive"})
      }
    } catch (error) {
      console.error("Error downloading letter:", error)
      toast({ title: "Error", description: "An unexpected error occurred while downloading.", variant: "destructive" })
    }
  }

  // ---------------- UI helpers ----------------
  const getStatusBadge = (status: ApplicationStatus) => {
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

  const displayApplicantName = (app: CoachApplication) => {
    if (app.player) return app.player.fullName ?? `${app.player.firstName} ${app.player.lastName}`
    return app.applicantName ?? "Unknown"
  }

  // ---------------- Render ----------------
  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["ROLE_OPERATIONS_MANAGER"]}>
        <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute allowedRoles={["ROLE_OPERATIONS_MANAGER"]}>
      <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Coach Applications (Operations)</h1>
              <p className="text-gray-600">Review HR-approved applications and sign as Operations.</p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search (name, email)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as ApplicationStatus)}
                className="border rounded px-2 py-2"
                aria-label="Filter by status"
              >
                <option value="ALL">All</option>
                <option value="HR_APPROVED">HR Approved (Queue)</option>
                <option value="OPERATIONS_APPROVED">Operations Approved</option>
                <option value="APPROVED">Fully Approved</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Applications</CardTitle>
            </CardHeader>
            <CardContent>
              {applications.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Applicant</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Certification</TableHead>
                        <TableHead>Experience</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {applications.map((app) => (
                        <TableRow key={app.id}>
                          <TableCell className="font-medium">{displayApplicantName(app)}</TableCell>
                          <TableCell>{app.player?.email ?? app.email ?? "—"}</TableCell>
                          <TableCell>{app.certification ?? app.coachingCertification ?? "—"}</TableCell>
                          <TableCell>{app.experience ?? (app.yearsOfExperience ? `${app.yearsOfExperience} yrs` : "—")}</TableCell>
                          <TableCell>{getStatusBadge(app.status)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="outline" size="icon" onClick={() => handleOpenDialog(app)}>
                                <Eye className="h-4 w-4" />
                                <span className="sr-only">View Details</span>
                              </Button>
                              {app.status === "HR_APPROVED" && (
                                <Button
                                  size="icon"
                                  className="bg-green-500 hover:bg-green-600 text-white"
                                  onClick={() => {
                                    setCurrentApplication(app)
                                    handleSignAsOperations()
                                  }}
                                  title="Sign as Operations"
                                >
                                  <Check className="h-4 w-4" />
                                  <span className="sr-only">Sign as Operations</span>
                                </Button>
                              )}
                              {/* Optional reject (requires backend ops status endpoint) */}
                              {app.status === "HR_APPROVED" && (
                                <Button
                                  variant="destructive"
                                  size="icon"
                                  onClick={() => {
                                    setCurrentApplication(app)
                                    handleReject()
                                  }}
                                  title="Reject"
                                >
                                  <X className="h-4 w-4" />
                                  <span className="sr-only">Reject</span>
                                </Button>
                              )}
                              {(app.status === "OPERATIONS_APPROVED" || app.status === "APPROVED") && (
                                <Button variant="secondary" size="sm" onClick={() => handleDownloadSignedLetter(app)}>
                                  <Download className="h-4 w-4 mr-2" /> Download Letter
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
                  <p className="text-gray-600">No items match the current filter.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {currentApplication && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogContent className="sm:max-w-[640px]">
                <DialogHeader>
                  <DialogTitle>
                    Coach Application Details — {getStatusBadge(currentApplication.status)}
                  </DialogTitle>
                </DialogHeader>

                <div className="grid gap-4 py-2">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="font-semibold">Applicant</div>
                    <div className="col-span-2">{displayApplicantName(currentApplication)}</div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="font-semibold">Email</div>
                    <div className="col-span-2">{currentApplication.player?.email ?? currentApplication.email ?? "—"}</div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="font-semibold">Phone</div>
                    <div className="col-span-2">{currentApplication.player?.phoneNumber ?? currentApplication.phoneNumber ?? "—"}</div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="font-semibold">Certification</div>
                    <div className="col-span-2">{currentApplication.certification ?? currentApplication.coachingCertification ?? "—"}</div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="font-semibold">Experience</div>
                    <div className="col-span-2">{currentApplication.experience ?? (currentApplication.yearsOfExperience ? `${currentApplication.yearsOfExperience} yrs` : "—")}</div>
                  </div>

                  {currentApplication.documentUrls && currentApplication.documentUrls.length > 0 && (
                    <div className="grid grid-cols-3 gap-2">
                      <div className="font-semibold">Documents</div>
                      <div className="col-span-2 space-y-1">
                        {currentApplication.documentUrls.map((url, idx) => (
                          <a
                            key={idx}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 underline block"
                          >
                            Document {idx + 1}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <DialogFooter className="flex flex-col gap-2 sm:flex-row justify-between">
                  <div className="flex flex-wrap gap-2">
                    {currentApplication.status === "HR_APPROVED" && (
                      <>
                        <Button onClick={handleSignAsOperations} className="bg-green-500 hover:bg-green-600 text-white">
                          <Check className="h-4 w-4 mr-2" /> Sign as Operations
                        </Button>
                        {/* Optional reject (requires backend ops status endpoint) */}
                        <Button variant="destructive" onClick={handleReject}>
                          <X className="h-4 w-4 mr-2" /> Reject
                        </Button>
                      </>
                    )}

                    {(currentApplication.status === "OPERATIONS_APPROVED" || currentApplication.status === "APPROVED") && (
                      <Button variant="secondary" onClick={() => handleDownloadSignedLetter()}>
                        <Download className="h-4 w-4 mr-2" /> Download Signed Letter
                      </Button>
                    )}
                  </div>

                  <Button variant="ghost" onClick={handleCloseDialog}>Close</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
