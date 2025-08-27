"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Search, DollarSign, BookOpen, Calendar, MapPin, User, Trophy, Star, FileText } from "lucide-react"
import { useRouter } from "next/navigation"

const sidebarItems = [
  { icon: <BookOpen className="h-4 w-4" />, label: "Dashboard", href: "/player/dashboard" },
  { icon: <Calendar className="h-4 w-4" />, label: "My Bookings", href: "/player/bookings", badge: "3" },
  { icon: <MapPin className="h-4 w-4" />, label: "Courts", href: "/player/courts" },
  { icon: <User className="h-4 w-4" />, label: "Coaches", href: "/player/coaches" },
  { icon: <Trophy className="h-4 w-4" />, label: "Tournaments", href: "/player/tournaments", badge: "2" },
  { icon: <DollarSign className="h-4 w-4" />, label: "Payments", href: "/player/payments" },
  { icon: <Star className="h-4 w-4" />, label: "Feedback", href: "/player/feedback" },
  { icon: <FileText className="h-4 w-4" />, label: "Coach Application", href: "/player/coach-application" },
]

interface Payment {
  id: number
  amount: number
  currency: string
  status: string
  paymentMethod: string
  transactionId: string
  description: string
  createdAt: string
}

export default function PlayerPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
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

      const url = searchQuery ? `/api/player/payments?query=${searchQuery}` : "/api/player/payments"
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setPayments(data.content || data) // Adjust based on backend response (Page or List)
      } else {
        console.error("Failed to fetch payments:", await response.text())
      }
    } catch (error) {
      console.error("Error fetching payments:", error)
    } finally {
      setLoading(false)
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
          <h1 className="text-3xl font-bold text-gray-900">My Payments</h1>
          <p className="text-gray-600">View your payment history for bookings and services.</p>

          <Card>
            <CardHeader>
              <CardTitle>All Payments</CardTitle>
              <CardDescription>Search and filter your payment transactions.</CardDescription>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search payments..."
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
                        <TableHead>Amount</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Description</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payments.map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell className="font-medium">{payment.transactionId?.substring(0, 8)}...</TableCell>
                          <TableCell>
                            {payment.amount.toFixed(2)} {payment.currency}
                          </TableCell>
                          <TableCell>{payment.paymentMethod}</TableCell>
                          <TableCell>{getStatusBadge(payment.status)}</TableCell>
                          <TableCell>{new Date(payment.createdAt).toLocaleString()}</TableCell>
                          <TableCell className="text-right">{payment.description}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No payments found</h3>
                  <p className="text-gray-600">Your payment history is empty.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
