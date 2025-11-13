"use client"

import type React from "react"

import { useState, useRef, type KeyboardEvent } from "react"
import { useMutation } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, ShieldCheck, AlertCircle, CheckCircle2 } from "lucide-react"
import { mockVerifyCode, mockResendCode } from "@/lib/api/auth"
import { cn } from "@/lib/utils"

type VerifyCodeFormProps = {
  email: string
  onSuccess: () => void
  onBack: () => void
}

export function VerifyCodeForm({ email, onSuccess, onBack }: VerifyCodeFormProps) {
  const [code, setCode] = useState(["", "", "", "", "", ""])
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  const verifyMutation = useMutation({
    mutationFn: mockVerifyCode,
    onSuccess: () => {
      setTimeout(() => {
        onSuccess()
      }, 1000)
    },
  })

  const resendMutation = useMutation({
    mutationFn: mockResendCode,
  })

  const handleChange = (index: number, value: string) => {
    // Only allow digits
    if (value && !/^\d$/.test(value)) return

    const newCode = [...code]
    newCode[index] = value
    setCode(newCode)

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }

    // Auto-submit when all fields are filled
    if (newCode.every((digit) => digit !== "") && value) {
      verifyMutation.mutate({ code: newCode.join(""), email })
    }
  }

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData("text").slice(0, 6)

    if (!/^\d+$/.test(pastedData)) return

    const newCode = pastedData.split("")
    while (newCode.length < 6) newCode.push("")

    setCode(newCode)

    // Focus last filled input
    const lastFilledIndex = Math.min(pastedData.length, 5)
    inputRefs.current[lastFilledIndex]?.focus()

    // Auto-submit if all 6 digits pasted
    if (pastedData.length === 6) {
      verifyMutation.mutate({ code: pastedData, email })
    }
  }

  const handleResend = () => {
    resendMutation.mutate(email)
    setCode(["", "", "", "", "", ""])
    inputRefs.current[0]?.focus()
  }

  const isAllFilled = code.every((digit) => digit !== "")

  return (
    <div className="w-full max-w-md mx-auto p-8">
      <div className="flex flex-col items-center mb-8">
        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
          <ShieldCheck className="w-6 h-6 text-primary" />
        </div>
        <h1 className="text-2xl font-semibold text-center text-balance mb-2">Two-Factor Authentication</h1>
        <p className="text-sm text-muted-foreground text-center text-balance">
          Enter the 6-digit code we sent to <span className="font-medium text-foreground">{email}</span>
        </p>
      </div>

      <div className="space-y-6">
        {verifyMutation.isError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {verifyMutation.error instanceof Error
                ? verifyMutation.error.message
                : "An error occurred. Please try again."}
            </AlertDescription>
          </Alert>
        )}

        {verifyMutation.isSuccess && (
          <Alert className="border-green-500/50 bg-green-50 dark:bg-green-950/20">
            <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
            <AlertDescription className="text-green-600 dark:text-green-400">
              Verification successful! Redirecting...
            </AlertDescription>
          </Alert>
        )}

        {resendMutation.isError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {resendMutation.error instanceof Error
                ? resendMutation.error.message
                : "Failed to resend code. Please try again."}
            </AlertDescription>
          </Alert>
        )}

        {resendMutation.isSuccess && (
          <Alert className="border-primary/50 bg-primary/5">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            <AlertDescription className="text-primary">
              Verification code has been resent to your email.
            </AlertDescription>
          </Alert>
        )}

        <div className="flex gap-2 justify-center" onPaste={handlePaste}>
          {code.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              disabled={verifyMutation.isPending || verifyMutation.isSuccess}
              className={cn(
                "w-12 h-14 text-center text-xl font-semibold border-2 rounded-lg",
                "focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "transition-all",
                digit ? "border-primary" : "border-input",
                verifyMutation.isError && isAllFilled && "border-destructive",
              )}
            />
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <Button
            type="button"
            onClick={handleResend}
            variant="outline"
            className="w-full bg-transparent"
            disabled={resendMutation.isPending || verifyMutation.isPending}
          >
            {resendMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Resending...
              </>
            ) : (
              "Resend code"
            )}
          </Button>

          <Button type="button" onClick={onBack} variant="ghost" className="w-full" disabled={verifyMutation.isPending}>
            Back to sign in
          </Button>
        </div>

        <div className="text-center text-sm text-muted-foreground space-y-1">
          <p>Test codes:</p>
          <p className="mt-1">Any 6-digit code - Success</p>
          <p>111111 - Invalid code</p>
          <p>222222 - Expired code</p>
          <p>333333 - Too many attempts</p>
        </div>
      </div>
    </div>
  )
}
