"use client"

import { useState } from "react"
import { SignInForm } from "@/components/auth/sign-in-form"
import { VerifyCodeForm } from "@/components/auth/verify-code-form"
import { CheckCircle2 } from "lucide-react"

export default function HomePage() {
  const [step, setStep] = useState<"signin" | "verify" | "success">("signin")
  const [userEmail, setUserEmail] = useState("")

  const handleLoginSuccess = (email: string) => {
    setUserEmail(email)
    setStep("verify")
  }

  const handleVerifySuccess = () => {
    setStep("success")
  }

  const handleBack = () => {
    setStep("signin")
    setUserEmail("")
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-md">
        {step === "signin" && <SignInForm onSuccess={handleLoginSuccess} />}
        {step === "verify" && <VerifyCodeForm email={userEmail} onSuccess={handleVerifySuccess} onBack={handleBack} />}
        {step === "success" && (
          <div className="w-full max-w-md mx-auto p-8 text-center">
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-950/20 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <h1 className="text-2xl font-semibold mb-2">Authentication Successful!</h1>
              <p className="text-muted-foreground mb-8">You have been successfully authenticated.</p>
              <button onClick={handleBack} className="text-sm text-primary hover:underline">
                Sign in again
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
