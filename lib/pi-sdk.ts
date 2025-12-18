"use client"

// Pi Network SDK v2.0 Integration
// Official Pi SDK types and interfaces

declare global {
  interface Window {
    Pi?: {
      init: (config: { version: string; sandbox: boolean }) => Promise<void>
      authenticate: (scopes: string[], onIncompletePaymentFound: (payment: any) => void) => Promise<any>
      createPayment: (paymentData: PaymentData, callbacks: PaymentCallbacks) => void
    }
  }
}

export interface PaymentData {
  amount: number
  memo: string
  metadata: {
    userId: string
    transactionId: string
    [key: string]: any
  }
}

export interface PaymentCallbacks {
  onReadyForServerApproval: (paymentId: string) => void
  onReadyForServerCompletion: (paymentId: string, txid: string) => void
  onCancel: (paymentId: string) => void
  onError: (error: Error, payment?: any) => void
}

export interface PaymentVerificationData {
  paymentId: string
  txid?: string
  amount: number
  userId: string
  transactionId: string
}

// Pi user authentication interface
export interface PiUser {
  uid: string
  username: string
  walletAddress?: string
  accessToken: string
}

// Initialize Pi SDK
export async function initializePiSDK(): Promise<boolean> {
  console.log("[v0] Initializing Pi SDK v2.0...")

  if (typeof window === "undefined") {
    console.log("[v0] Pi SDK: Not in browser environment")
    return false
  }

  if (!window.Pi) {
    console.log("[v0] Pi SDK: Pi object not found - not in Pi Browser")
    return false
  }

  try {
    const sandboxMode = getSandboxMode()
    await window.Pi.init({
      version: "2.0",
      sandbox: sandboxMode,
    })
    console.log("[v0] Pi SDK initialized successfully (sandbox:", sandboxMode, ")")
    return true
  } catch (error) {
    console.error("[v0] Pi SDK initialization error:", error)
    return false
  }
}

// Check if Pi SDK is available
export function isPiSDKAvailable(): boolean {
  return typeof window !== "undefined" && !!window.Pi
}

// Create Pi Payment
export async function createPiPayment(
  amount: number,
  memo: string,
  metadata: { userId: string; transactionId: string; [key: string]: any },
  onSuccess: (paymentId: string, txid: string) => void,
  onError: (error: string) => void,
  onCancel: () => void,
): Promise<void> {
  console.log("[v0] Creating Pi payment:", { amount, memo, metadata })

  if (!isPiSDKAvailable()) {
    console.error("[v0] Pi SDK not available")
    onError("Pi SDK not available. Please open this app in Pi Browser.")
    return
  }

  const paymentData: PaymentData = {
    amount,
    memo,
    metadata,
  }

  const callbacks: PaymentCallbacks = {
    onReadyForServerApproval: async (paymentId: string) => {
      console.log("[v0] Payment ready for server approval:", paymentId)

      try {
        // Send to backend for approval
        const response = await fetch("/api/verify-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            paymentId,
            action: "approve",
            amount: paymentData.amount,
            userId: metadata.userId,
            transactionId: metadata.transactionId,
          }),
        })

        const result = await response.json()
        console.log("[v0] Server approval response:", result)

        if (!result.success) {
          throw new Error(result.message || "Server approval failed")
        }
      } catch (error) {
        console.error("[v0] Server approval error:", error)
        onError(error instanceof Error ? error.message : "Payment approval failed")
      }
    },

    onReadyForServerCompletion: async (paymentId: string, txid: string) => {
      console.log("[v0] Payment ready for server completion:", { paymentId, txid })

      try {
        // Send to backend for completion
        const response = await fetch("/api/verify-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            paymentId,
            txid,
            action: "complete",
            amount: paymentData.amount,
            userId: metadata.userId,
            transactionId: metadata.transactionId,
          }),
        })

        const result = await response.json()
        console.log("[v0] Server completion response:", result)

        if (result.success) {
          onSuccess(paymentId, txid)
        } else {
          throw new Error(result.message || "Server completion failed")
        }
      } catch (error) {
        console.error("[v0] Server completion error:", error)
        onError(error instanceof Error ? error.message : "Payment completion failed")
      }
    },

    onCancel: (paymentId: string) => {
      console.log("[v0] Payment cancelled:", paymentId)
      onCancel()
    },

    onError: (error: Error, payment?: any) => {
      console.error("[v0] Payment error:", error, payment)
      onError(error.message || "Payment failed")
    },
  }

  try {
    window.Pi!.createPayment(paymentData, callbacks)
  } catch (error) {
    console.error("[v0] Create payment error:", error)
    onError(error instanceof Error ? error.message : "Failed to create payment")
  }
}

// Authenticate user with Pi Network
export async function authenticatePiUser(
  scopes: string[] = ["username", "payments", "wallet_address"],
): Promise<PiUser> {
  console.log("[v0] Authenticating Pi user with scopes:", scopes)

  if (!isPiSDKAvailable()) {
    throw new Error("Pi SDK not available. Please open this app in Pi Browser.")
  }

  try {
    const auth = await window.Pi!.authenticate(scopes, (payment) => {
      console.log("[v0] Incomplete payment found:", payment)
      // Handle incomplete payment
    })

    console.log("[v0] Pi authentication successful:", auth)

    // Extract user data from Pi authentication response
    const piUser: PiUser = {
      uid: auth.user.uid,
      username: auth.user.username,
      walletAddress: auth.user.wallet_address,
      accessToken: auth.accessToken,
    }

    return piUser
  } catch (error) {
    console.error("[v0] Pi authentication error:", error)
    throw error
  }
}

export function setSandboxMode(enabled: boolean): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("pi_sandbox_mode", enabled ? "true" : "false")
    console.log("[v0] Pi SDK sandbox mode:", enabled ? "enabled" : "disabled")
  }
}

export function getSandboxMode(): boolean {
  if (typeof window === "undefined") return true
  return localStorage.getItem("pi_sandbox_mode") !== "false"
}
