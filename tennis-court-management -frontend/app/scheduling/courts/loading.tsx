import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Calendar, Users, MapPin, Clock, Bell } from "lucide-react"

const sidebarItems = [
  { icon: <Calendar className="h-4 w-4" />, label: "Dashboard", href: "/scheduling/dashboard" },
  { icon: <MapPin className="h-4 w-4" />, label: "Court Schedule", href: "/scheduling/courts" },
  { icon: <Users className="h-4 w-4" />, label: "Coach Schedule", href: "/scheduling/coaches" },
  { icon: <Clock className="h-4 w-4" />, label: "Bookings", href: "/scheduling/bookings" },
  { icon: <Bell className="h-4 w-4" />, label: "Notifications", href: "/scheduling/notifications", badge: "2" },
]

export default function SchedulingCourtsLoading() {
  return (
    <ProtectedRoute allowedRoles={["ROLE_SCHEDULING_STAFF"]}>
      <DashboardLayout
        sidebarItems={sidebarItems}
        userRole="ROLE_SCHEDULING_STAFF"
        userName="Loading User"
        userEmail="loading@example.com"
      >
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600"></div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
