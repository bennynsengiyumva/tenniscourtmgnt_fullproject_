import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"

export default function ViewSignedLetterLoading() {
  return (
    <ProtectedRoute allowedRoles={["ROLE_PLAYER", "ROLE_ADMIN"]}>
      <DashboardLayout sidebarItems={[]} userRole="ROLE_PLAYER" userName="Loading User" userEmail="loading@example.com">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
