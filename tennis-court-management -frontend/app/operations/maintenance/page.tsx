"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Search, Wrench, Plus, Eye, MapPin, DollarSign, Users, Bell, FileText } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "@/components/ui/use-toast"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const sidebarItems = [
  { icon: <Wrench className="h-4 w-4" />, label: "Dashboard", href: "/operations/dashboard" },
  { icon: <MapPin className="h-4 w-4" />, label: "Court Maintenance", href: "/operations/maintenance" },
  {
    icon: <FileText className="h-4 w-4" />,
    label: "Coach Applications",
    href: "/operations/coach-applications",
    badge: "1",
  },
  { icon: <DollarSign className="h-4 w-4" />, label: "Expenses", href: "/operations/expenses" },
  { icon: <Users className="h-4 w-4" />, label: "Staff Management", href: "/operations/staff" },
  { icon: <Bell className="h-4 w-4" />, label: "Notifications", href: "/operations/notifications", badge: "4" },
]

interface MaintenanceTask {
  id: number
  courtName: string
  description: string
  priority: string // LOW, MEDIUM, HIGH
  status: string // PENDING, IN_PROGRESS, COMPLETED, CANCELLED
  assignedTo?: string
  scheduledDate?: string
  completionDate?: string
  notes?: string
  createdAt: string
}

export default function OperationsMaintenancePage() {
  const [maintenanceTasks, setMaintenanceTasks] = useState<MaintenanceTask[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [userName, setUserName] = useState("Operations Manager")
  const [userEmail, setUserEmail] = useState("operations@example.com")
  const [userRole, setUserRole] = useState("ROLE_OPERATIONS_MANAGER")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentTask, setCurrentTask] = useState<MaintenanceTask | null>(null)
  const [taskNotes, setTaskNotes] = useState("")
  const [taskStatus, setTaskStatus] = useState("")
  const [taskAssignedTo, setTaskAssignedTo] = useState("")
  const router = useRouter()

  useEffect(() => {
    const storedUserName = localStorage.getItem("userName")
    const storedUserEmail = localStorage.getItem("userEmail")
    const storedUserRole = localStorage.getItem("userRole")

    if (storedUserName) setUserName(storedUserName)
    if (storedUserEmail) setUserEmail(storedUserEmail)
    if (storedUserRole) setUserRole(storedUserRole)

    fetchMaintenanceTasks()
  }, [searchQuery])

  const fetchMaintenanceTasks = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const url = searchQuery ? `/api/operations/maintenance?query=${searchQuery}` : "/api/operations/maintenance"
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setMaintenanceTasks(data.content || data) // Adjust based on backend response
      } else {
        console.error("Failed to fetch maintenance tasks:", await response.text())
      }
    } catch (error) {
      console.error("Error fetching maintenance tasks:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDialog = (task: MaintenanceTask) => {
    setCurrentTask(task)
    setTaskNotes(task.notes || "")
    setTaskStatus(task.status)
    setTaskAssignedTo(task.assignedTo || "")
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setCurrentTask(null)
    setTaskNotes("")
    setTaskStatus("")
    setTaskAssignedTo("")
  }

  const handleUpdateTask = async () => {
    if (!currentTask) return

    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const updatePayload = {
        status: taskStatus,
        assignedTo: taskAssignedTo,
        notes: taskNotes,
      }

      const response = await fetch(`/api/operations/maintenance/${currentTask.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updatePayload),
      })

      if (response.ok) {
        toast({
          title: "Success!",
          description: "Maintenance task updated successfully.",
        })
        fetchMaintenanceTasks()
        handleCloseDialog()
      } else {
        const errorData = await response.text()
        toast({
          title: "Error",
          description: `Failed to update task: ${errorData}`,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error updating task:", error)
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
      case "IN_PROGRESS":
        return <Badge className="bg-blue-100 text-blue-800">In Progress</Badge>
      case "COMPLETED":
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>
      case "CANCELLED":
        return <Badge className="bg-red-100 text-red-800">Cancelled</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "LOW":
        return (
          <Badge variant="outline" className="bg-gray-100 text-gray-800">
            Low
          </Badge>
        )
      case "MEDIUM":
        return (
          <Badge variant="outline" className="bg-orange-100 text-orange-800">
            Medium
          </Badge>
        )
      case "HIGH":
        return (
          <Badge variant="outline" className="bg-red-100 text-red-800">
            High
          </Badge>
        )
      default:
        return <Badge variant="outline">{priority}</Badge>
    }
  }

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
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">Court Maintenance</h1>
            <Button onClick={() => router.push("/operations/maintenance/new")}>
              <Plus className="mr-2 h-4 w-4" />
              Create New Task
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>All Maintenance Tasks</CardTitle>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search tasks by court or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-full md:w-80"
                />
              </div>
            </CardHeader>
            <CardContent>
              {maintenanceTasks.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Court</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Assigned To</TableHead>
                        <TableHead>Scheduled Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {maintenanceTasks.map((task) => (
                        <TableRow key={task.id}>
                          <TableCell className="font-medium">{task.courtName}</TableCell>
                          <TableCell>{task.description}</TableCell>
                          <TableCell>{getPriorityBadge(task.priority)}</TableCell>
                          <TableCell>{getStatusBadge(task.status)}</TableCell>
                          <TableCell>{task.assignedTo || "Unassigned"}</TableCell>
                          <TableCell>
                            {task.scheduledDate ? new Date(task.scheduledDate).toLocaleDateString() : "N/A"}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="outline" size="icon" onClick={() => handleOpenDialog(task)}>
                              <Eye className="h-4 w-4" />
                              <span className="sr-only">View/Edit</span>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Wrench className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No maintenance tasks found</h3>
                  <p className="text-gray-600">All courts are in perfect condition!</p>
                </div>
              )}
            </CardContent>
          </Card>

          {currentTask && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Maintenance Task Details</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Court:</Label>
                    <div className="col-span-3">{currentTask.courtName}</div>
                  </div>
                  <div className="grid grid-cols-4 items-start gap-4">
                    <Label className="text-right">Description:</Label>
                    <div className="col-span-3 whitespace-pre-wrap">{currentTask.description}</div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Priority:</Label>
                    <div className="col-span-3">{getPriorityBadge(currentTask.priority)}</div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="taskStatus" className="text-right">
                      Status:
                    </Label>
                    <Select value={taskStatus} onValueChange={setTaskStatus}>
                      <SelectTrigger id="taskStatus" className="col-span-3">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PENDING">Pending</SelectItem>
                        <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                        <SelectItem value="COMPLETED">Completed</SelectItem>
                        <SelectItem value="CANCELLED">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="taskAssignedTo" className="text-right">
                      Assigned To:
                    </Label>
                    <Input
                      id="taskAssignedTo"
                      value={taskAssignedTo}
                      onChange={(e) => setTaskAssignedTo(e.target.value)}
                      className="col-span-3"
                      placeholder="Assign staff member"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Scheduled Date:</Label>
                    <div className="col-span-3">
                      {currentTask.scheduledDate ? new Date(currentTask.scheduledDate).toLocaleDateString() : "N/A"}
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right">Completion Date:</Label>
                    <div className="col-span-3">
                      {currentTask.completionDate ? new Date(currentTask.completionDate).toLocaleDateString() : "N/A"}
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="taskNotes" className="text-right">
                      Notes:
                    </Label>
                    <Textarea
                      id="taskNotes"
                      value={taskNotes}
                      onChange={(e) => setTaskNotes(e.target.value)}
                      className="col-span-3"
                      rows={3}
                      placeholder="Add internal notes..."
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={handleCloseDialog}>
                    Close
                  </Button>
                  <Button onClick={handleUpdateTask}>Save Changes</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
