import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Calendar, Users, MapPin, Clock, FileText, Bell } from "lucide-react"

const sidebarItems = [
  { icon: <Calendar className="h-4 w-4" />, label: "Dashboard", href: "/receptionist/dashboard" },
  { icon: <Clock className="h-4 w-4" />, label: "Bookings", href: "/receptionist/bookings" },
  { icon: <MapPin className="h-4 w-4" />, label: "Courts", href: "/receptionist/courts" },
  { icon: <Users className="h-4 w-4" />, label: "Coaches", href: "/receptionist/coaches" },
  {
    icon: <FileText className="h-4 w-4" />,
    label: "Coach Applications",
    href: "/receptionist/coach-applications",
    badge: "3",
  },
  { icon: <Bell className="h-4 w-4" />, label: "Notifications", href: "/receptionist/notifications", badge: "1" },
]

export default function ReceptionistCoachApplicationsLoading() {
  return (
    <ProtectedRoute allowedRoles={["ROLE_RECEPTIONIST"]}>
      <DashboardLayout
        sidebarItems={sidebarItems}
        userRole="ROLE_RECEPTIONIST"
        userName="Loading User"
        userEmail="loading@example.com"
      >
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
