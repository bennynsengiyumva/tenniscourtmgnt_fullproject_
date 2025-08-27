import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Users, Briefcase, FileText, DollarSign, Bell } from "lucide-react"

const sidebarItems = [
  { icon: <Users className="h-4 w-4" />, label: "Dashboard", href: "/hr/dashboard" },
  { icon: <FileText className="h-4 w-4" />, label: "Leave Requests", href: "/hr/leave-requests", badge: "7" },
  { icon: <Briefcase className="h-4 w-4" />, label: "Coach Applications", href: "/hr/coach-applications", badge: "2" },
  { icon: <DollarSign className="h-4 w-4" />, label: "Payroll", href: "/hr/payroll" },
  { icon: <Bell className="h-4 w-4" />, label: "Notifications", href: "/hr/notifications", badge: "3" },
]

export default function HrCoachApplicationsLoading() {
  return (
    <ProtectedRoute allowedRoles={["ROLE_HR_STAFF"]}>
      <DashboardLayout
        sidebarItems={sidebarItems}
        userRole="ROLE_HR_STAFF"
        userName="Loading User"
        userEmail="loading@example.com"
      >
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
