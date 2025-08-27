"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Search, Eye, Check, FileText, Users, Briefcase, DollarSign, Bell } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "@/components/ui/use-toast"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"

// Sidebar items
const sidebarItems = [
    { icon: <Users className="h-4 w-4" />, label: "Dashboard", href: "/hr/dashboard" },
    { icon: <FileText className="h-4 w-4" />, label: "Leave Requests", href: "/hr/leave-requests", badge: "7" },
    { icon: <Briefcase className="h-4 w-4" />, label: "Coach Applications", href: "/hr/coach-applications", badge: "2" },
    { icon: <DollarSign className="h-4 w-4" />, label: "Payroll", href: "/hr/payroll" },
    { icon: <Bell className="h-4 w-4" />, label: "Notifications", href: "/hr/notifications", badge: "3" },
]

// Backend model interface
interface CoachApplication {
    id: number
    player: {
        id: number
        fullName: string
        email: string
    }
    certification: string
    experience: number
    status: "PENDING" | "DOCUMENTS_RECEIVED" | "HR_APPROVED" | "OPERATIONS_APPROVED" | "APPROVED" | "REJECTED"
    letterUrl?: string
    isLetterGenerated: boolean
    isHrSigned: boolean
    isOperationsSigned: boolean
    createdAt: string
    updatedAt: string
}

export default function HrCoachApplicationsPage() {
    const [applications, setApplications] = useState<CoachApplication[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState("")
    const [userName, setUserName] = useState("HR Staff")
    const [userEmail, setUserEmail] = useState("hr@example.com")
    const [userRole, setUserRole] = useState("ROLE_HR_STAFF")
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [currentApplication, setCurrentApplication] = useState<CoachApplication | null>(null)
    const router = useRouter()

    useEffect(() => {
        const storedUserName = localStorage.getItem("userName")
        const storedUserEmail = localStorage.getItem("userEmail")
        const storedUserRole = localStorage.getItem("userRole")

        if (storedUserName) setUserName(storedUserName)
        if (storedUserEmail) setUserEmail(storedUserEmail)
        if (storedUserRole) setUserRole(storedUserRole)

        fetchApplications()
    }, [])

    const fetchApplications = async () => {
        setLoading(true)
        try {
            const token = localStorage.getItem("authToken")
            if (!token) {
                router.push("/login")
                return
            }

            const response = await fetch("http://localhost:8080/api/coach-applications/status/DOCUMENTS_RECEIVED", {
                headers: { Authorization: `Bearer ${token}` },
            })

            if (response.ok) {
                const data: CoachApplication[] = await response.json()
                setApplications(data)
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
        setIsDialogOpen(true)
    }

    const handleCloseDialog = () => {
        setIsDialogOpen(false)
        setCurrentApplication(null)
    }

    const handleSignByHr = async (id: number) => {
        try {
            const token = localStorage.getItem("authToken")
            if (!token) {
                router.push("/login")
                return
            }

            const response = await fetch(`http://localhost:8080/api/coach-applications/${id}/sign-hr`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
            })

            if (response.ok) {
                toast({ title: "Success!", description: "Application signed by HR." })
                fetchApplications()
                handleCloseDialog()
            } else {
                const errorData = await response.text()
                toast({ title: "Error", description: `Failed to sign application: ${errorData}`, variant: "destructive" })
            }
        } catch (error) {
            console.error("Error signing application:", error)
            toast({ title: "Error", description: "An unexpected error occurred.", variant: "destructive" })
        }
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "PENDING":
                return <Badge variant="secondary">Pending Submission</Badge>
            case "DOCUMENTS_RECEIVED":
                return <Badge className="bg-yellow-100 text-yellow-800">Pending HR Review</Badge>
            case "HR_APPROVED":
                return <Badge className="bg-blue-100 text-blue-800">Forwarded to Operations</Badge>
            case "APPROVED":
                return <Badge className="bg-green-100 text-green-800">Approved</Badge>
            case "REJECTED":
                return <Badge className="bg-red-100 text-red-800">Rejected</Badge>
            default:
                return <Badge>{status}</Badge>
        }
    }

    const filteredApplications = applications.filter(app => 
        app.player.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.certification.toLowerCase().includes(searchQuery.toLowerCase())
    )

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
                    <h1 className="text-3xl font-bold text-gray-900">Coach Applications (HR)</h1>
                    <p className="text-gray-600">Review applications that have received documents from the receptionist.</p>

                    <Card>
                        <CardHeader>
                            <CardTitle>Applications Awaiting HR Review</CardTitle>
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
                            {filteredApplications.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Applicant Name</TableHead>
                                                <TableHead>Specialty</TableHead>
                                                <TableHead>Experience</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filteredApplications.map((app) => (
                                                <TableRow key={app.id}>
                                                    <TableCell className="font-medium">{app.player.fullName}</TableCell>
                                                    <TableCell>{app.certification}</TableCell>
                                                    <TableCell>{app.experience} yrs</TableCell>
                                                    <TableCell>{getStatusBadge(app.status)}</TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Button variant="outline" size="icon" onClick={() => handleOpenDialog(app)}>
                                                                <Eye className="h-4 w-4" />
                                                                <span className="sr-only">View Details</span>
                                                            </Button>
                                                            <Button 
                                                                size="icon"
                                                                className="bg-green-500 hover:bg-green-600 text-white"
                                                                onClick={() => handleSignByHr(app.id)}
                                                            >
                                                                <Check className="h-4 w-4" />
                                                                <span className="sr-only">Sign & Approve</span>
                                                            </Button>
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
                                    <p className="text-gray-600">No applications currently awaiting HR review.</p>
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
                                        <div className="col-span-3">{currentApplication.player.fullName}</div>
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label className="text-right">Email:</Label>
                                        <div className="col-span-3">{currentApplication.player.email}</div>
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label className="text-right">Specialty:</Label>
                                        <div className="col-span-3">{currentApplication.certification}</div>
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label className="text-right">Experience:</Label>
                                        <div className="col-span-3">{currentApplication.experience} years</div>
                                    </div>
                                    {currentApplication.letterUrl && (
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label className="text-right">Official Letter:</Label>
                                            <div className="col-span-3">
                                                <a href={currentApplication.letterUrl} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                                                    View Letter
                                                </a>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" onClick={handleCloseDialog}>
                                        Close
                                    </Button>
                                    <Button onClick={() => handleSignByHr(currentApplication.id)}>
                                        Sign & Forward to Operations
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
