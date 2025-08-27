"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  Search,
  DollarSign,
  RefreshCcw,
  Download,
  UserIcon,
  Users,
  MapPin,
  Calendar,
  Trophy,
  FileText,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "@/components/ui/use-toast"

const sidebarItems = [
  { icon: <UserIcon className="h-4 w-4" />, label: "Dashboard", href: "/admin/dashboard" },
  { icon: <Users className="h-4 w-4" />, label: "Users", href: "/admin/users" },
  { icon: <MapPin className="h-4 w-4" />, label: "Courts", href: "/admin/courts" },
  { icon: <Calendar className="h-4 w-4" />, label: "Bookings", href: "/admin/bookings" },
  { icon: <DollarSign className="h-4 w-4" />, label: "Payments", href: "/admin/payments" },
  { icon: <Trophy className="h-4 w-4" />, label: "Tournaments", href: "/admin/tournaments" },
  { icon: <FileText className="h-4 w-4" />, label: "Coach Applications", href: "/admin/coach-applications" },
]

interface Payment {
  id: number
  user: { firstName: string; lastName: string }
  amount: number
  currency: string
  status: string
  paymentMethod: string
  transactionId: string
  description: string
  createdAt: string
  processedAt?: string
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [userName, setUserName] = useState("Admin")
  const [userEmail, setUserEmail] = useState("admin@example.com")
  const [userRole, setUserRole] = useState("ROLE_ADMIN")
  const router = useRouter()

  useEffect(() => {
    const storedUserName = localStorage.getItem("userName")
    const storedUserEmail = localStorage.getItem("userEmail")
    const storedUserRole = localStorage.getItem("userRole")

    if (storedUserName) setUserName(storedUserName)
    if (storedUserEmail) setUserEmail(storedUserEmail)
    if (storedUserRole) setUserRole(storedUserRole)

    fetchPayments()
  }, [searchQuery])

  const fetchPayments = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const url = searchQuery ? `/api/admin/payments?query=${searchQuery}` : "/api/admin/payments"
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setPayments(data.content || data) // Assuming backend returns Page object or direct list
      } else {
        console.error("Failed to fetch payments:", await response.text())
      }
    } catch (error) {
      console.error("Error fetching payments:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleRefundPayment = async (paymentId: number) => {
    if (!confirm("Are you sure you want to refund this payment?")) return

    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const response = await fetch(`/api/admin/payments/${paymentId}/refund`, {
        method: "POST", // Assuming POST for refund action
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        toast({
          title: "Success!",
          description: "Payment refunded successfully.",
        })
        fetchPayments() // Refresh the list
      } else {
        console.error("Failed to refund payment:", await response.text())
        toast({
          title: "Error",
          description: "Failed to refund payment.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error refunding payment:", error)
      toast({
        title: "Error",
        description: "An error occurred while refunding payment.",
        variant: "destructive",
      })
    }
  }

  const handleExportPayments = async () => {
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const response = await fetch("/api/admin/payments/export", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `payments_export_${new Date().toISOString()}.csv` // Or whatever format backend provides
        document.body.appendChild(a)
        a.click()
        a.remove()
        window.URL.revokeObjectURL(url)
        toast({
          title: "Success!",
          description: "Payments exported successfully.",
        })
      } else {
        console.error("Failed to export payments:", await response.text())
        toast({
          title: "Error",
          description: "Failed to export payments.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error exporting payments:", error)
      toast({
        title: "Error",
        description: "An error occurred while exporting payments.",
        variant: "destructive",
      })
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>
      case "PENDING":
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
      case "REFUNDED":
        return <Badge className="bg-red-100 text-red-800">Refunded</Badge>
      case "FAILED":
        return <Badge className="bg-gray-100 text-gray-800">Failed</Badge>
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
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">Payment Management</h1>
            <Button onClick={handleExportPayments}>
              <Download className="mr-2 h-4 w-4" />
              Export Payments
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>All Payments</CardTitle>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search payments by transaction ID or user email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-full md:w-80"
                />
              </div>
            </CardHeader>
            <CardContent>
              {payments.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Transaction ID</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payments.map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell className="font-medium">{payment.transactionId?.substring(0, 8)}...</TableCell>
                          <TableCell>
                            {payment.user.firstName} {payment.user.lastName}
                          </TableCell>
                          <TableCell>
                            {payment.amount.toFixed(2)} {payment.currency}
                          </TableCell>
                          <TableCell>{payment.paymentMethod}</TableCell>
                          <TableCell>{getStatusBadge(payment.status)}</TableCell>
                          <TableCell>{new Date(payment.createdAt).toLocaleString()}</TableCell>
                          <TableCell className="text-right">
                            {payment.status === "COMPLETED" && (
                              <Button variant="destructive" size="icon" onClick={() => handleRefundPayment(payment.id)}>
                                <RefreshCcw className="h-4 w-4" />
                                <span className="sr-only">Refund</span>
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-600">No payments found.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
