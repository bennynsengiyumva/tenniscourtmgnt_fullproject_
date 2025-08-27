"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Search, Eye, Check, X, FileText, Users, Briefcase, DollarSign, Bell } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "@/components/ui/use-toast"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"

const sidebarItems = [
  { icon: <Users className="h-4 w-4" />, label: "Dashboard", href: "/hr/dashboard" },
  { icon: <FileText className="h-4 w-4" />, label: "Leave Requests", href: "/hr/leave-requests", badge: "7" },
  { icon: <Briefcase className="h-4 w-4" />, label: "Coach Applications", href: "/hr/coach-applications", badge: "2" },
  { icon: <DollarSign className="h-4 w-4" />, label: "Payroll", href: "/hr/payroll" },
  { icon: <Bell className="h-4 w-4" />, label: "Notifications", href: "/hr/notifications", badge: "3" },
]

interface LeaveRequest {
  id: number
  employeeName: string
  employeeEmail: string
  startDate: string
  endDate: string
  reason: string
  status: string // PENDING, APPROVED, REJECTED
  hrNotes?: string
  createdAt: string
}

export default function HrLeaveRequestsPage() {
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [userName, setUserName] = useState("HR Staff")
  const [userEmail, setUserEmail] = useState("hr@example.com")
  const [userRole, setUserRole] = useState("ROLE_HR_STAFF")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentRequest, setCurrentRequest] = useState<LeaveRequest | null>(null)
  const [hrNotes, setHrNotes] = useState("")
  const router = useRouter()

  useEffect(() => {
    const storedUserName = localStorage.getItem("userName")
    const storedUserEmail = localStorage.getItem("userEmail")
    const storedUserRole = localStorage.getItem("userRole")

    if (storedUserName) setUserName(storedUserName)
    if (storedUserEmail) setUserEmail(storedUserEmail)
    if (storedUserRole) setUserRole(storedUserRole)

    fetchLeaveRequests()
  }, [searchQuery])

  const fetchLeaveRequests = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const url = searchQuery ? `/api/hr/leave-requests?query=${searchQuery}` : "/api/hr/leave-requests"
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setLeaveRequests(data.content || data) // Adjust based on backend response
      } else {
        console.error("Failed to fetch leave requests:", await response.text())
      }
    } catch (error) {
      console.error("Error fetching leave requests:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDialog = (request: LeaveRequest) => {
    setCurrentRequest(request)
    setHrNotes(request.hrNotes || "")
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setCurrentRequest(null)
    setHrNotes("")
  }

  const handleUpdateStatus = async (status: string) => {
    if (!currentRequest) return

    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const response = await fetch(`/api/hr/leave-requests/${currentRequest.id}/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status, notes: hrNotes }),
      })

      if (response.ok) {
        toast({
          title: "Success!",
          description: `Leave request status updated to ${status}.`,
        })
        fetchLeaveRequests()
        handleCloseDialog()
      } else {
        const errorData = await response.text()
        toast({
          title: "Error",
          description: `Failed to update leave request status: ${errorData}`,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error updating leave request status:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      })
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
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
      <ProtectedRoute allowedRoles={["ROLE_HR_STAFF"]}>
        <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute allowedRoles={["ROLE_HR_STAFF"]}>
      <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
        <div className="space-y-6">
          <h1 className="text-3xl font-bold text-gray-900">Leave Requests</h1>
          <p className="text-gray-600">Review and manage employee leave requests.</p>

          <Card>
            <CardHeader>
              <CardTitle>Requests Awaiting Review</CardTitle>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search requests..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-full md:w-80"
                />
              </div>
            </CardHeader>
            <CardContent>
              {leaveRequests.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Employee</TableHead>
                        <TableHead>Dates</TableHead>
                        <TableHead>Reason</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {leaveRequests.map((request) => (
                        <TableRow key={request.id}>
                          <TableCell className="font-medium">{request.employeeName}</TableCell>
                          <TableCell>
                            {new Date(request.startDate).toLocaleDateString()} -{" "}
                            {new Date(request.endDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell>{request.reason}</TableCell>
                          <TableCell>{getStatusBadge(request.status)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="outline" size="icon" onClick={() => handleOpenDialog(request)}>
                                <Eye className="h-4 w-4" />
                                <span className="sr-only">View Details</span>
                              </Button>
                              {request.status === "PENDING" && (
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
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No leave requests found</h3>
                  <p className="text-gray-600">No new leave requests requiring HR review.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {currentRequest && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Leave Request Details</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Employee:</Label>
                    <div className="col-span-3">{currentRequest.employeeName}</div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Email:</Label>
                    <div className="col-span-3">{currentRequest.employeeEmail}</div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Start Date:</Label>
                    <div className="col-span-3">{new Date(currentRequest.startDate).toLocaleDateString()}</div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">End Date:</Label>
                    <div className="col-span-3">{new Date(currentRequest.endDate).toLocaleDateString()}</div>
                  </div>
                  <div className="grid grid-cols-4 items-start gap-4">
                    <Label className="text-right">Reason:</Label>
                    <div className="col-span-3 whitespace-pre-wrap">{currentRequest.reason}</div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Current Status:</Label>
                    <div className="col-span-3">{getStatusBadge(currentRequest.status)}</div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="hrNotes" className="text-right">
                      Your Notes:
                    </Label>
                    <Textarea
                      id="hrNotes"
                      value={hrNotes}
                      onChange={(e) => setHrNotes(e.target.value)}
                      className="col-span-3"
                      rows={3}
                      placeholder="Add notes for this request..."
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={handleCloseDialog}>
                    Close
                  </Button>
                  {currentRequest.status === "PENDING" && (
                    <>
                      <Button onClick={() => handleUpdateStatus("APPROVED")}>Approve Request</Button>
                      <Button variant="destructive" onClick={() => handleUpdateStatus("REJECTED")}>
                        Reject Request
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
