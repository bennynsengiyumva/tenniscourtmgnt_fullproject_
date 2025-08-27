import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { BookOpen, Calendar, User, Star, DollarSign, MessageSquare } from "lucide-react"

const sidebarItems = [
  { icon: <BookOpen className="h-4 w-4" />, label: "Dashboard", href: "/coach/dashboard" },
  { icon: <Calendar className="h-4 w-4" />, label: "My Schedule", href: "/coach/schedule" },
  { icon: <User className="h-4 w-4" />, label: "My Players", href: "/coach/players" },
  { icon: <Star className="h-4 w-4" />, label: "Feedback", href: "/coach/feedback" },
  { icon: <DollarSign className="h-4 w-4" />, label: "Earnings", href: "/coach/earnings" },
  { icon: <MessageSquare className="h-4 w-4" />, label: "Notifications", href: "/coach/notifications", badge: "5" },
]

export default function CoachScheduleLoading() {
  return (
    <ProtectedRoute allowedRoles={["ROLE_COACH"]}>
      <DashboardLayout
        sidebarItems={sidebarItems}
        userRole="ROLE_COACH"
        userName="Loading User"
        userEmail="loading@example.com"
      >
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
