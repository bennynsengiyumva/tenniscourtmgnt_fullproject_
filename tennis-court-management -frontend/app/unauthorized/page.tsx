"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-12 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <CardTitle className="text-4xl font-bold text-red-600">401</CardTitle>
          <h2 className="mt-4 text-2xl font-semibold text-gray-900">Unauthorized Access</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-gray-600">You do not have permission to access this page.</p>
          <p className="text-gray-600">
            Please log in with an authorized account or contact support if you believe this is an error.
          </p>
          <div className="flex flex-col space-y-2">
            <Link href="/" passHref>
              <Button className="w-full">Go to Login Page</Button>
            </Link>
            <Button variant="outline" className="w-full bg-transparent" onClick={() => window.history.back()}>
              Go Back
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
