"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useToast } from "@/components/ui/use-toast"

interface ProtectedRouteProps {
  children: React.ReactNode
  allowedRoles: string[]
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const verifyAuth = async () => {
      const token = localStorage.getItem("authToken")
      const userRole = localStorage.getItem("userRole")

      if (!token) {
        toast({
          title: "Authentication Required",
          description: "Please log in to access this page.",
          variant: "destructive",
        })
        router.push("/")
        return
      }

      try {
        const response = await fetch("/api/auth/verify-token", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ token }),
        })

        if (response.ok) {
          const data = await response.json()
          if (data.isValid && data.user) {
            setIsAuthenticated(true)
            localStorage.setItem("userName", `${data.user.firstName} ${data.user.lastName}`)
            localStorage.setItem("userEmail", data.user.email)
            localStorage.setItem("userId", data.user.id)

            const userRoles: string[] = data.user.roles || []
            localStorage.setItem("userRole", userRoles[0] || "ROLE_PLAYER") // Store primary role

            const hasPermission = allowedRoles.some((role) => userRoles.includes(role))
            if (hasPermission) {
              setIsAuthorized(true)
            } else {
              toast({
                title: "Authorization Denied",
                description: "You do not have permission to view this page.",
                variant: "destructive",
              })
              router.push("/unauthorized")
            }
          } else {
            toast({
              title: "Session Expired",
              description: "Your session has expired. Please log in again.",
              variant: "destructive",
            })
            localStorage.removeItem("authToken")
            localStorage.removeItem("userRole")
            localStorage.removeItem("userName")
            localStorage.removeItem("userEmail")
            localStorage.removeItem("userId")
            router.push("/")
          }
        } else {
          const errorData = await response.json()
          toast({
            title: "Authentication Error",
            description: errorData.error || "Failed to verify session.",
            variant: "destructive",
          })
          localStorage.removeItem("authToken")
          localStorage.removeItem("userRole")
          localStorage.removeItem("userName")
          localStorage.removeItem("userEmail")
          localStorage.removeItem("userId")
          router.push("/")
        }
      } catch (error) {
        console.error("Error during authentication check:", error)
        toast({
          title: "Network Error",
          description: "Could not connect to authentication service.",
          variant: "destructive",
        })
        localStorage.removeItem("authToken")
        localStorage.removeItem("userRole")
        localStorage.removeItem("userName")
        localStorage.removeItem("userEmail")
        localStorage.removeItem("userId")
        router.push("/")
      } finally {
        setLoading(false)
      }
    }

    verifyAuth()
  }, [router, toast, allowedRoles])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-gray-900"></div>
      </div>
    )
  }

  if (isAuthenticated && isAuthorized) {
    return <>{children}</>
  }

  return null // Or a fallback UI if not authorized/authenticated
}
