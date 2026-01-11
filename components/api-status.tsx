"use client"

import { useEffect, useState } from "react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react"
import { getCategories } from "@/lib/api"

export function ApiStatusIndicator() {
  const [status, setStatus] = useState<"checking" | "connected" | "disconnected">("checking")
  const [error, setError] = useState<string>("")

  useEffect(() => {
    checkConnection()
    // Check connection every 30 seconds
    const interval = setInterval(checkConnection, 30000)
    return () => clearInterval(interval)
  }, [])

  const checkConnection = async () => {
    setStatus("checking")
    try {
      await getCategories()
      setStatus("connected")
      setError("")
    } catch (err: any) {
      setStatus("disconnected")
      setError(err.message || "Cannot connect to backend")
    }
  }

  if (status === "checking") {
    return (
      <Alert className="mb-4">
        <Loader2 className="h-4 w-4 animate-spin" />
        <AlertTitle>Checking Connection</AlertTitle>
        <AlertDescription>Verifying backend API connection...</AlertDescription>
      </Alert>
    )
  }

  if (status === "disconnected") {
    return (
      <Alert variant="destructive" className="mb-4">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Backend Not Connected</AlertTitle>
        <AlertDescription>
          {error || "Cannot connect to backend server. Please ensure it's running on http://localhost:8080"}
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <Alert className="mb-4 bg-green-50 border-green-200">
      <CheckCircle2 className="h-4 w-4 text-green-600" />
      <AlertTitle className="text-green-800">Backend Connected</AlertTitle>
      <AlertDescription className="text-green-700">
        Successfully connected to backend API at http://localhost:8080
      </AlertDescription>
    </Alert>
  )
}

