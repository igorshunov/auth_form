export type LoginCredentials = {
  email: string
  password: string
}

export type VerifyCodeData = {
  code: string
  email: string
}

export type LoginResponse = {
  success: boolean
  requiresTwoFactor: boolean
  email: string
}

export type VerifyResponse = {
  success: boolean
  token: string
}

// Simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// Simulate different scenarios for testing
export const mockLogin = async (credentials: LoginCredentials): Promise<LoginResponse> => {
  await delay(1500)

  // Test different email patterns to simulate various scenarios
  if (credentials.email === "network@error.com") {
    throw new Error("Network error. Please check your connection.")
  }

  if (credentials.email === "invalid@credentials.com") {
    throw new Error("Invalid email or password.")
  }

  if (credentials.email === "server@error.com") {
    throw new Error("Server error. Please try again later.")
  }

  if (!credentials.email || !credentials.password) {
    throw new Error("Email and password are required.")
  }

  if (!credentials.email.includes("@")) {
    throw new Error("Please enter a valid email address.")
  }

  if (credentials.password.length < 6) {
    throw new Error("Password must be at least 6 characters.")
  }

  // Success case - require 2FA
  return {
    success: true,
    requiresTwoFactor: true,
    email: credentials.email,
  }
}

export const mockVerifyCode = async (data: VerifyCodeData): Promise<VerifyResponse> => {
  await delay(1500)

  // Test different code patterns to simulate various scenarios
  if (data.code === "000000") {
    throw new Error("Network error. Please check your connection.")
  }

  if (data.code === "111111") {
    throw new Error("Invalid verification code. Please try again.")
  }

  if (data.code === "222222") {
    throw new Error("Verification code has expired. Please request a new one.")
  }

  if (data.code === "333333") {
    throw new Error("Too many attempts. Please try again later.")
  }

  if (data.code === "444444") {
    throw new Error("Server error. Please try again later.")
  }

  if (data.code.length !== 6) {
    throw new Error("Please enter a 6-digit code.")
  }

  if (!/^\d+$/.test(data.code)) {
    throw new Error("Code must contain only numbers.")
  }

  // Success case
  return {
    success: true,
    token: "mock-auth-token-" + Date.now(),
  }
}

export const mockResendCode = async (email: string): Promise<void> => {
  await delay(1000)

  if (email === "network@error.com") {
    throw new Error("Network error. Please check your connection.")
  }

  if (email === "limit@error.com") {
    throw new Error("Too many requests. Please wait before requesting again.")
  }

  // Success case - code resent
}
