"use client"
import { encrypt, decrypt } from "./auth"

const PAYMENT_ENCRYPTION_KEY = "omni-id-payment-secure-2024"
const PI_TO_USD_RATE = 3.0 // Mock exchange rate - in production, fetch from API

export type TransactionType = "send" | "receive" | "okx_transfer"
export type TransactionStatus = "pending" | "success" | "failed"
export type PaymentGateway = "pi_network" | "okx"

export interface Transaction {
  id: string
  userId: string
  type: TransactionType
  amount: number
  amountUsd: number
  status: TransactionStatus
  gateway: PaymentGateway
  recipient?: string
  sender?: string
  hash: string
  timestamp: string
  description?: string
  verificationCode?: string
}

export interface WalletBalance {
  pi: number
  usd: number
  lastUpdated: string
}

// Detect if running in Pi Browser
export function isPiBrowser(): boolean {
  if (typeof window === "undefined") return false
  return !!(window as any).Pi
}

// Detect if OKX Wallet is available
export function isOKXWallet(): boolean {
  if (typeof window === "undefined") return false
  return !!(window as any).okxwallet
}

// Get user's wallet balance
export function getWalletBalance(userId: string): WalletBalance {
  if (typeof window === "undefined") {
    return { pi: 0, usd: 0, lastUpdated: new Date().toISOString() }
  }

  const encrypted = localStorage.getItem(`omni_wallet_${userId}`)
  if (!encrypted) {
    const defaultBalance = { pi: 1247.89, usd: 3743.67, lastUpdated: new Date().toISOString() }
    saveWalletBalance(userId, defaultBalance)
    return defaultBalance
  }

  try {
    const decrypted = decrypt(encrypted)
    return JSON.parse(decrypted)
  } catch {
    return { pi: 0, usd: 0, lastUpdated: new Date().toISOString() }
  }
}

// Save wallet balance
function saveWalletBalance(userId: string, balance: WalletBalance): void {
  const encrypted = encrypt(JSON.stringify(balance))
  localStorage.setItem(`omni_wallet_${userId}`, encrypted)
}

// Update wallet balance
export function updateWalletBalance(userId: string, piAmount: number): void {
  const balance = getWalletBalance(userId)
  balance.pi += piAmount
  balance.usd = balance.pi * PI_TO_USD_RATE
  balance.lastUpdated = new Date().toISOString()
  saveWalletBalance(userId, balance)
}

// Get all transactions for user
export function getTransactions(userId: string): Transaction[] {
  if (typeof window === "undefined") return []

  const encrypted = localStorage.getItem(`omni_transactions_${userId}`)
  if (!encrypted) return []

  try {
    const decrypted = decrypt(encrypted)
    return JSON.parse(decrypted)
  } catch {
    return []
  }
}

// Save transactions
function saveTransactions(userId: string, transactions: Transaction[]): void {
  const encrypted = encrypt(JSON.stringify(transactions))
  localStorage.setItem(`omni_transactions_${userId}`, encrypted)
}

// Generate transaction hash
function generateHash(): string {
  return `0x${Math.random().toString(16).substring(2, 10)}...${Math.random().toString(16).substring(2, 6)}`
}

// Generate 2FA verification code
export function generate2FACode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

// Send 2FA code (in production, send via SMS/Email)
export function send2FACode(userId: string, code: string): { success: boolean; message: string } {
  // In production, send via SMS or email
  // For demo, store in localStorage temporarily
  const encrypted = encrypt(JSON.stringify({ code, timestamp: Date.now() }))
  localStorage.setItem(`omni_2fa_${userId}`, encrypted)

  return { success: true, message: "Verification code sent" }
}

// Verify 2FA code
export function verify2FACode(userId: string, code: string): { success: boolean; message: string } {
  if (typeof window === "undefined") return { success: false, message: "Invalid environment" }

  const encrypted = localStorage.getItem(`omni_2fa_${userId}`)
  if (!encrypted) return { success: false, message: "No verification code found" }

  try {
    const decrypted = decrypt(encrypted)
    const { code: storedCode, timestamp } = JSON.parse(decrypted)

    // Code expires after 5 minutes
    if (Date.now() - timestamp > 5 * 60 * 1000) {
      localStorage.removeItem(`omni_2fa_${userId}`)
      return { success: false, message: "Verification code expired" }
    }

    if (code !== storedCode) {
      return { success: false, message: "Invalid verification code" }
    }

    localStorage.removeItem(`omni_2fa_${userId}`)
    return { success: true, message: "Verification successful" }
  } catch {
    return { success: false, message: "Verification error" }
  }
}

// Send Pi payment
export async function sendPiPayment(
  userId: string,
  recipient: string,
  amount: number,
  description?: string,
): Promise<{ success: boolean; message: string; transaction?: Transaction }> {
  try {
    // Check balance
    const balance = getWalletBalance(userId)
    if (balance.pi < amount) {
      return { success: false, message: "Insufficient balance" }
    }

    // Detect payment gateway
    const gateway: PaymentGateway = isPiBrowser() ? "pi_network" : "okx"

    // In production, integrate with Pi Network SDK or OKX API
    // For demo, simulate payment
    const transaction: Transaction = {
      id: `tx_${Date.now()}`,
      userId,
      type: "send",
      amount: -amount,
      amountUsd: -amount * PI_TO_USD_RATE,
      status: "pending",
      gateway,
      recipient,
      hash: generateHash(),
      timestamp: new Date().toISOString(),
      description,
    }

    // Save transaction
    const transactions = getTransactions(userId)
    transactions.unshift(transaction)
    saveTransactions(userId, transactions)

    // Simulate processing delay
    setTimeout(() => {
      transaction.status = "success"
      saveTransactions(userId, transactions)
      updateWalletBalance(userId, -amount)
    }, 2000)

    return { success: true, message: "Payment initiated", transaction }
  } catch (error) {
    return { success: false, message: "Payment failed" }
  }
}

// Receive Pi payment
export async function receivePiPayment(
  userId: string,
  sender: string,
  amount: number,
  description?: string,
): Promise<{ success: boolean; message: string; transaction?: Transaction }> {
  try {
    const gateway: PaymentGateway = isPiBrowser() ? "pi_network" : "okx"

    const transaction: Transaction = {
      id: `tx_${Date.now()}`,
      userId,
      type: "receive",
      amount,
      amountUsd: amount * PI_TO_USD_RATE,
      status: "success",
      gateway,
      sender,
      hash: generateHash(),
      timestamp: new Date().toISOString(),
      description,
    }

    const transactions = getTransactions(userId)
    transactions.unshift(transaction)
    saveTransactions(userId, transactions)

    updateWalletBalance(userId, amount)

    return { success: true, message: "Payment received", transaction }
  } catch (error) {
    return { success: false, message: "Failed to receive payment" }
  }
}

// Transfer from OKX to Pi Wallet
export async function transferFromOKX(
  userId: string,
  amount: number,
): Promise<{ success: boolean; message: string; transaction?: Transaction }> {
  try {
    const transaction: Transaction = {
      id: `tx_${Date.now()}`,
      userId,
      type: "okx_transfer",
      amount,
      amountUsd: amount * PI_TO_USD_RATE,
      status: "pending",
      gateway: "okx",
      sender: "OKX Exchange",
      hash: generateHash(),
      timestamp: new Date().toISOString(),
      description: "Transfer from OKX to Pi Wallet",
    }

    const transactions = getTransactions(userId)
    transactions.unshift(transaction)
    saveTransactions(userId, transactions)

    // Simulate OKX transfer processing
    setTimeout(() => {
      transaction.status = "success"
      saveTransactions(userId, transactions)
      updateWalletBalance(userId, amount)
    }, 3000)

    return { success: true, message: "OKX transfer initiated", transaction }
  } catch (error) {
    return { success: false, message: "Transfer failed" }
  }
}

// Convert Pi to USD
export function piToUsd(pi: number): number {
  return pi * PI_TO_USD_RATE
}

// Convert USD to Pi
export function usdToPi(usd: number): number {
  return usd / PI_TO_USD_RATE
}

// Get exchange rate
export function getExchangeRate(): number {
  return PI_TO_USD_RATE
}

// Format currency
export function formatPi(amount: number): string {
  return `${amount.toFixed(2)} π`
}

export function formatUsd(amount: number): string {
  return `$${amount.toFixed(2)}`
}
