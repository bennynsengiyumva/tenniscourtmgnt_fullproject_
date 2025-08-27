"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/use-toast"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [otp, setOtp] = useState("")
  const [step, setStep] = useState(1) // 1: Login, 2: OTP Verification
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Clear any existing token on page load to ensure a fresh login
    localStorage.removeItem("authToken")
    localStorage.removeItem("userRole")
    localStorage.removeItem("userName")
    localStorage.removeItem("userEmail")
    localStorage.removeItem("userId")
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      if (response.ok) {
        toast({
          title: "OTP Sent",
          description: "A verification code has been sent to your email. Please enter it to complete login.",
        })
        setStep(2)
      } else {
        const errorData = await response.text()
        toast({
          title: "Login Failed",
          description: errorData || "Invalid credentials or an error occurred.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Login error:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch("/api/auth/verify-login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, code: otp }),
      })

      if (response.ok) {
        const data = await response.json()
        const { accessToken, userId, twoFactorRequired } = data

        if (accessToken) {
          localStorage.setItem("authToken", accessToken)

          // Fetch user details to get roles and full name
          const userDetailsResponse = await fetch("/api/auth/me", {
            method: "GET",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
          })

          if (userDetailsResponse.ok) {
            const userDetails = await userDetailsResponse.json()
            const userRoles: string[] = userDetails.roles || []
            const userName = `${userDetails.firstName} ${userDetails.lastName}`
            const userEmail = userDetails.email

            localStorage.setItem("userRole", userRoles[0] || "ROLE_PLAYER") // Store the primary role
            localStorage.setItem("userName", userName)
            localStorage.setItem("userEmail", userEmail)
            localStorage.setItem("userId", userDetails.id)

            toast({
              title: "Login Successful",
              description: `Welcome, ${userName}!`,
            })

            // Redirect based on role
            if (userRoles.includes("ROLE_ADMIN")) {
              router.push("/admin/dashboard")
            } else if (userRoles.includes("ROLE_PLAYER")) {
              router.push("/player/dashboard")
            } else if (userRoles.includes("ROLE_COACH")) {
              router.push("/coach/dashboard")
            } else if (userRoles.includes("ROLE_HR_STAFF")) {
              router.push("/hr/dashboard")
            } else if (userRoles.includes("ROLE_SCHEDULING_STAFF")) {
              router.push("/scheduling/dashboard")
            } else if (userRoles.includes("ROLE_OPERATIONS_MANAGER")) {
              router.push("/operations/dashboard")
            } else if (userRoles.includes("ROLE_RECEPTIONIST")) {
              router.push("/receptionist/dashboard")
            } else {
              router.push("/unauthorized") // Fallback for unknown roles
            }
          } else {
            const userDetailsError = await userDetailsResponse.text()
            console.error("Failed to fetch user details after OTP:", userDetailsError)
            toast({
              title: "Login Failed",
              description: "Could not retrieve user details. Please try again.",
              variant: "destructive",
            })
            localStorage.removeItem("authToken") // Clear token if user details fetch fails
          }
        } else if (twoFactorRequired) {
          // This path might be for a separate 2FA step if not combined with OTP login
          toast({
            title: "Two-Factor Authentication",
            description: "Additional verification required. Please check your 2FA method.",
          })
          // Potentially redirect to a dedicated 2FA page
        }
      } else {
        const errorData = await response.text()
        toast({
          title: "OTP Verification Failed",
          description: errorData || "Invalid or expired OTP. Please try again.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("OTP verification error:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred during OTP verification. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-12 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Login to your account</CardTitle>
          <CardDescription>Enter your email and password below</CardDescription>
        </CardHeader>
        <CardContent>
          {step === 1 && (
            <form onSubmit={handleLogin} className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Logging in..." : "Login"}
              </Button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleVerifyOtp} className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="otp">OTP Code</Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="Enter OTP from email"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Verifying..." : "Verify OTP"}
              </Button>
              <Button variant="link" className="w-full" onClick={() => setStep(1)} disabled={loading}>
                Back to Login
              </Button>
            </form>
          )}

          <div className="mt-4 text-center text-sm">
            {step === 1 && (
              <>
                Don't have an account?{" "}
                <Link href="/register" className="underline">
                  Sign up
                </Link>
                <br />
                <Link href="/forgot-password" className="underline">
                  Forgot password?
                </Link>
              </>
            )}
            {step === 2 && (
              <Button
                variant="link"
                className="w-full"
                onClick={async () => {
                  setLoading(true)
                  try {
                    const response = await fetch("/api/auth/resend-verification", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ email }),
                    })
                    if (response.ok) {
                      toast({ title: "OTP Resent", description: "A new OTP has been sent to your email." })
                    } else {
                      const errorData = await response.text()
                      toast({ title: "Failed to Resend OTP", description: errorData, variant: "destructive" })
                    }
                  } catch (error) {
                    console.error("Error resending OTP:", error)
                    toast({ title: "Error", description: "An unexpected error occurred.", variant: "destructive" })
                  } finally {
                    setLoading(false)
                  }
                }}
                disabled={loading}
              >
                Resend OTP
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
