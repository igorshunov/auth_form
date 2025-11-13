"use client"

import type React from "react"

import { useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, ShieldCheck, AlertCircle } from "lucide-react"
import { mockLogin } from "@/lib/api/auth"

type SignInFormProps = {
  onSuccess: (email: string) => void
}

export function SignInForm({ onSuccess }: SignInFormProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const loginMutation = useMutation({
    mutationFn: mockLogin,
    onSuccess: (data) => {
      if (data.requiresTwoFactor) {
        onSuccess(data.email)
      }
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    loginMutation.mutate({ email, password })
  }

  return (
    <div className="w-full max-w-md mx-auto p-8">
      <div className="flex flex-col items-center mb-8">
        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
          <ShieldCheck className="w-6 h-6 text-primary" />
        </div>
        <h1 className="text-2xl font-semibold text-center text-balance">Sign in to your account to continue</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {loginMutation.isError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {loginMutation.error instanceof Error
                ? loginMutation.error.message
                : "An error occurred. Please try again."}
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loginMutation.isPending}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loginMutation.isPending}
            required
          />
        </div>

        <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
          {loginMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            "Continue with email"
          )}
        </Button>

        <div className="text-center text-sm text-muted-foreground">
          <p>Test credentials:</p>
          <p className="mt-1">Any email/password (6+ chars) - Success</p>
          <p>invalid@credentials.com - Invalid error</p>
          <p>network@error.com - Network error</p>
        </div>
      </form>
    </div>
  )
}
