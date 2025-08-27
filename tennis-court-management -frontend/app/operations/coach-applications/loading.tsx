import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Wrench, MapPin, FileText, DollarSign, Users, Bell } from "lucide-react"

const sidebarItems = [
  { icon: <Wrench className="h-4 w-4" />, label: "Dashboard", href: "/operations/dashboard" },
  { icon: <MapPin className="h-4 w-4" />, label: "Court Maintenance", href: "/operations/maintenance" },
  {
    icon: <FileText className="h-4 w-4" />,
    label: "Coach Applications",
    href: "/api/coach-applications/opeations",
    badge: "1",
  },
  { icon: <DollarSign className="h-4 w-4" />, label: "Expenses", href: "/operations/expenses" },
  { icon: <Users className="h-4 w-4" />, label: "Staff Management", href: "/operations/staff" },
  { icon: <Bell className="h-4 w-4" />, label: "Notifications", href: "/operations/notifications", badge: "4" },
]

export default function OperationsCoachApplicationsLoading() {
  return (
    <ProtectedRoute allowedRoles={["ROLE_OPERATIONS_MANAGER"]}>
      <DashboardLayout
        sidebarItems={sidebarItems}
        userRole="ROLE_OPERATIONS_MANAGER"
        userName="Loading User"
        userEmail="loading@example.com"
      >
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
