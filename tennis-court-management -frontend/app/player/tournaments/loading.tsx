import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { BookOpen, Calendar, MapPin, User, Trophy, CreditCard, Star, FileText } from "lucide-react"

const sidebarItems = [
  { icon: <BookOpen className="h-4 w-4" />, label: "Dashboard", href: "/player/dashboard" },
  { icon: <Calendar className="h-4 w-4" />, label: "My Bookings", href: "/player/bookings", badge: "3" },
  { icon: <MapPin className="h-4 w-4" />, label: "Courts", href: "/player/courts" },
  { icon: <User className="h-4 w-4" />, label: "Coaches", href: "/player/coaches" },
  { icon: <Trophy className="h-4 w-4" />, label: "Tournaments", href: "/player/tournaments", badge: "2" },
  { icon: <CreditCard className="h-4 w-4" />, label: "Payments", href: "/player/payments" },
  { icon: <Star className="h-4 w-4" />, label: "Feedback", href: "/player/feedback" },
  { icon: <FileText className="h-4 w-4" />, label: "Coach Application", href: "/player/coach-application" },
]

export default function PlayerTournamentsLoading() {
  return (
    <ProtectedRoute allowedRoles={["ROLE_PLAYER"]}>
      <DashboardLayout
        sidebarItems={sidebarItems}
        userRole="ROLE_PLAYER"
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
