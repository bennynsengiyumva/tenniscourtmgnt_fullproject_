"use client"

import type React from "react"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import ProtectedRoute from "@/components/auth/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/use-toast"
import { useRouter } from "next/navigation"
import { Users, UserIcon, MapPin, Calendar, CreditCard, Trophy, FileText } from "lucide-react"

const sidebarItems = [
  { icon: <UserIcon className="h-4 w-4" />, label: "Dashboard", href: "/admin/dashboard" },
  { icon: <Users className="h-4 w-4" />, label: "Users", href: "/admin/users" },
  { icon: <MapPin className="h-4 w-4" />, label: "Courts", href: "/admin/courts" },
  { icon: <Calendar className="h-4 w-4" />, label: "Bookings", href: "/admin/bookings" },
  { icon: <CreditCard className="h-4 w-4" />, label: "Payments", href: "/admin/payments" },
  { icon: <Trophy className="h-4 w-4" />, label: "Tournaments", href: "/admin/tournaments" },
  { icon: <FileText className="h-4 w-4" />, label: "Coach Applications", href: "/admin/coach-applications" },
]

interface User {
  id: number
  firstName: string
  lastName: string
  email: string
  phoneNumber: string
  roles: string[]
  twoFactorEnabled: boolean
  profilePictureUrl?: string
  address?: string
  city?: string
  state?: string
  zipCode?: string
  country?: string
  skillLevel?: string
  coachingSpecialty?: string
  coachingCertification?: string
  yearsOfExperience?: number
  bio?: string
  hourlyRate?: number
}

export default function AdminEditUserPage({ params }: { params: { id: string } }) {
  const userId = params.id
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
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

    fetchUser()
  }, [userId])

  const fetchUser = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const response = await fetch(`/api/admin/users/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setUser(data)
      } else {
        console.error("Failed to fetch user:", await response.text())
        toast({
          title: "Error",
          description: "Failed to load user data.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching user:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred while fetching user data.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target
    setUser((prev) => (prev ? { ...prev, [id]: value } : null))
  }

  const handleRoleChange = (value: string) => {
    setUser((prev) => (prev ? { ...prev, roles: [value] } : null)) // Assuming single role for simplicity
  }

  const handleTwoFactorToggle = (checked: boolean) => {
    setUser((prev) => (prev ? { ...prev, twoFactorEnabled: checked } : null))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setSubmitting(true)
    try {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
        return
      }

      const updatePayload = {
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phoneNumber,
        profilePictureUrl: user.profilePictureUrl || null,
        address: user.address || null,
        city: user.city || null,
        state: user.state || null,
        zipCode: user.zipCode || null,
        country: user.country || null,
        skillLevel: user.skillLevel || null,
        coachingSpecialty: user.coachingSpecialty || null,
        coachingCertification: user.coachingCertification || null,
        yearsOfExperience: user.yearsOfExperience || null,
        bio: user.bio || null,
        hourlyRate: user.hourlyRate || null,
        // Note: Email and roles are typically not updated via profile update endpoint
        // Two-factor enabled might have its own endpoint or be part of a security update
      }

      const response = await fetch(`/api/admin/users/${userId}/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updatePayload),
      })

      if (response.ok) {
        toast({
          title: "Success!",
          description: "User profile updated successfully.",
        })
        router.push("/admin/users")
      } else {
        const errorData = await response.text()
        toast({
          title: "Error",
          description: `Failed to update user: ${errorData}`,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error updating user:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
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

  if (!user) {
    return (
      <ProtectedRoute allowedRoles={["ROLE_ADMIN"]}>
        <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
          <div className="text-center py-8">User not found.</div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  const isCoach = user.roles.includes("ROLE_COACH")
  const isPlayer = user.roles.includes("ROLE_PLAYER")

  return (
    <ProtectedRoute allowedRoles={["ROLE_ADMIN"]}>
      <DashboardLayout sidebarItems={sidebarItems} userRole={userRole} userName={userName} userEmail={userEmail}>
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">
              Edit User: {user.firstName} {user.lastName}
            </h1>
            <Button variant="outline" onClick={() => router.push("/admin/users")}>
              Back to Users
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>User Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="grid gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input id="firstName" value={user.firstName} onChange={handleChange} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input id="lastName" value={user.lastName} onChange={handleChange} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={user.email} disabled /> {/* Email usually not editable */}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phoneNumber">Phone Number</Label>
                    <Input id="phoneNumber" value={user.phoneNumber} onChange={handleChange} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="profilePictureUrl">Profile Picture URL</Label>
                    <Input id="profilePictureUrl" value={user.profilePictureUrl || ""} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Select value={user.roles[0]} onValueChange={handleRoleChange}>
                      <SelectTrigger id="role">
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ROLE_PLAYER">Player</SelectItem>
                        <SelectItem value="ROLE_COACH">Coach</SelectItem>
                        <SelectItem value="ROLE_RECEPTIONIST">Receptionist</SelectItem>
                        <SelectItem value="ROLE_HR_STAFF">HR Staff</SelectItem>
                        <SelectItem value="ROLE_SCHEDULING_STAFF">Scheduling Staff</SelectItem>
                        <SelectItem value="ROLE_OPERATIONS_MANAGER">Operations Manager</SelectItem>
                        <SelectItem value="ROLE_ADMIN">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input id="address" value={user.address || ""} onChange={handleChange} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input id="city" value={user.city || ""} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input id="state" value={user.state || ""} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="zipCode">Zip Code</Label>
                    <Input id="zipCode" value={user.zipCode || ""} onChange={handleChange} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input id="country" value={user.country || ""} onChange={handleChange} />
                </div>

                {isPlayer && (
                  <div className="space-y-2">
                    <Label htmlFor="skillLevel">Skill Level</Label>
                    <Input id="skillLevel" value={user.skillLevel || ""} onChange={handleChange} />
                  </div>
                )}

                {isCoach && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="coachingSpecialty">Coaching Specialty</Label>
                        <Input id="coachingSpecialty" value={user.coachingSpecialty || ""} onChange={handleChange} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="coachingCertification">Coaching Certification</Label>
                        <Input
                          id="coachingCertification"
                          value={user.coachingCertification || ""}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="yearsOfExperience">Years of Experience</Label>
                        <Input
                          id="yearsOfExperience"
                          type="number"
                          value={user.yearsOfExperience || ""}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="hourlyRate">Hourly Rate</Label>
                        <Input
                          id="hourlyRate"
                          type="number"
                          step="0.01"
                          value={user.hourlyRate || ""}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Input id="bio" value={user.bio || ""} onChange={handleChange} />
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="twoFactorEnabled"
                    checked={user.twoFactorEnabled}
                    onCheckedChange={handleTwoFactorToggle}
                  />
                  <Label htmlFor="twoFactorEnabled">Two-Factor Authentication Enabled</Label>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={submitting}>
                    {submitting ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
