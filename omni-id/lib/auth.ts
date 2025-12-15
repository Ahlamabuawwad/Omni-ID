"use client"

import CryptoJS from "crypto-js"
import { debugLogger } from "@/lib/debug-logger"

const ENCRYPTION_KEY = "omni-id-secure-key-2024"
const SESSION_TIMEOUT = 10 * 60 * 1000 // 10 minutes in milliseconds

export interface User {
  id: string
  email: string
  name: string
  phone?: string
  piId?: string
  piUid?: string
  username?: string
  lastLogin?: string
  createdAt?: string
  identityVisibilityStatus?: boolean
}

interface StoredUser extends User {
  password: string
}

interface SessionData {
  userId: string
  lastActivity: number
  persistent: boolean
  token: string
}

// Encrypt data
export function encrypt(data: string): string {
  return CryptoJS.AES.encrypt(data, ENCRYPTION_KEY).toString()
}

// Decrypt data
export function decrypt(encryptedData: string): string {
  const bytes = CryptoJS.AES.decrypt(encryptedData, ENCRYPTION_KEY)
  return bytes.toString(CryptoJS.enc.Utf8)
}

// Get all users from storage
function getUsers(): StoredUser[] {
  if (typeof window === "undefined") return []
  const encrypted = localStorage.getItem("omni_users")
  if (!encrypted) return []
  try {
    const decrypted = decrypt(encrypted)
    const users = JSON.parse(decrypted)
    // Validate users array
    if (!Array.isArray(users)) {
      console.error("[v0] Users data is not an array, clearing")
      localStorage.removeItem("omni_users")
      return []
    }
    return users
  } catch (error) {
    console.error("[v0] Error decrypting users, clearing corrupted data:", error)
    localStorage.removeItem("omni_users")
    return []
  }
}

// Save users to storage
function saveUsers(users: StoredUser[]): void {
  const encrypted = encrypt(JSON.stringify(users))
  localStorage.setItem("omni_users", encrypted)
}

// Register new user
export function register(
  email: string,
  password: string,
  name: string,
  phone?: string,
  piUid?: string,
  username?: string,
): { success: boolean; message: string; user?: User } {
  const users = getUsers()

  // Check if user already exists
  if (users.find((u) => u.email === email)) {
    return { success: false, message: "User already exists" }
  }

  const newUser: StoredUser = {
    id: `user_${Date.now()}`,
    email,
    password: encrypt(password),
    name,
    phone,
    piId: `PI${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
    piUid,
    username,
    createdAt: new Date().toISOString(),
    identityVisibilityStatus: true,
  }

  users.push(newUser)
  saveUsers(users)

  const { password: _, ...userWithoutPassword } = newUser
  return { success: true, message: "Registration successful", user: userWithoutPassword }
}

export function login(
  email: string,
  password: string,
  stayLoggedIn = false,
): { success: boolean; message: string; user?: User } {
  const users = getUsers()
  const user = users.find((u) => u.email === email)

  if (!user) {
    return { success: false, message: "User not found" }
  }

  try {
    const decryptedPassword = decrypt(user.password)
    if (decryptedPassword !== password) {
      return { success: false, message: "Invalid password" }
    }

    // Generate secure session token
    const token = encrypt(`${user.id}:${Date.now()}:${Math.random()}`)

    // Set session with persistence flag
    const session: SessionData = {
      userId: user.id,
      lastActivity: Date.now(),
      persistent: stayLoggedIn,
      token,
    }

    const encryptedSession = encrypt(JSON.stringify(session))

    // Store in localStorage (persistent) or sessionStorage (temporary)
    if (stayLoggedIn) {
      localStorage.setItem("omni_session", encryptedSession)
      localStorage.setItem("omni_stay_logged_in", "true")
    } else {
      sessionStorage.setItem("omni_session", encryptedSession)
      localStorage.removeItem("omni_stay_logged_in")
    }

    const { password: _, ...userWithoutPassword } = user
    return { success: true, message: "Login successful", user: userWithoutPassword }
  } catch {
    return { success: false, message: "Authentication error" }
  }
}

export function getSession(): { userId: string; lastActivity: number; persistent: boolean } | null {
  if (typeof window === "undefined") return null

  // Check both localStorage (persistent) and sessionStorage (temporary)
  const persistentSession = localStorage.getItem("omni_session")
  const temporarySession = sessionStorage.getItem("omni_session")
  const encrypted = persistentSession || temporarySession

  if (!encrypted) return null

  try {
    const decrypted = decrypt(encrypted)
    const session: SessionData = JSON.parse(decrypted)

    if (!session.userId || typeof session.lastActivity !== "number") {
      console.error("[v0] Invalid session data structure, clearing")
      logout()
      return null
    }

    // For non-persistent sessions, check timeout
    if (!session.persistent && Date.now() - session.lastActivity > SESSION_TIMEOUT) {
      logout()
      return null
    }

    // Auto-refresh: Update last activity
    session.lastActivity = Date.now()
    const updatedSession = encrypt(JSON.stringify(session))

    // Update in the correct storage
    if (session.persistent) {
      localStorage.setItem("omni_session", updatedSession)
    } else {
      sessionStorage.setItem("omni_session", updatedSession)
    }

    return {
      userId: session.userId,
      lastActivity: session.lastActivity,
      persistent: session.persistent,
    }
  } catch (error) {
    console.error("[v0] Error decrypting session, clearing corrupted data:", error)
    logout()
    return null
  }
}

// Get current user
export function getCurrentUser(): User | null {
  try {
    const session = getSession()
    if (!session) return null

    const users = getUsers()
    const user = users.find((u) => u.id === session.userId)
    if (!user) {
      console.error("[v0] User not found for session, clearing session")
      logout()
      return null
    }

    const { password: _, ...userWithoutPassword } = user
    return userWithoutPassword
  } catch (error) {
    console.error("[v0] Error getting current user:", error)
    return null
  }
}

export function logout(): void {
  localStorage.removeItem("omni_session")
  sessionStorage.removeItem("omni_session")
  localStorage.removeItem("omni_stay_logged_in")
}

export function getStayLoggedInPreference(): boolean {
  if (typeof window === "undefined") return false
  return localStorage.getItem("omni_stay_logged_in") === "true"
}

export function updateStayLoggedInPreference(stayLoggedIn: boolean): void {
  if (typeof window === "undefined") return

  const session = getSession()
  if (!session) return

  // Get current session data
  const encrypted = localStorage.getItem("omni_session") || sessionStorage.getItem("omni_session")
  if (!encrypted) return

  try {
    const decrypted = decrypt(encrypted)
    const sessionData: SessionData = JSON.parse(decrypted)

    // Update persistence flag
    sessionData.persistent = stayLoggedIn
    const updatedSession = encrypt(JSON.stringify(sessionData))

    // Move session to appropriate storage
    if (stayLoggedIn) {
      localStorage.setItem("omni_session", updatedSession)
      sessionStorage.removeItem("omni_session")
      localStorage.setItem("omni_stay_logged_in", "true")
    } else {
      sessionStorage.setItem("omni_session", updatedSession)
      localStorage.removeItem("omni_session")
      localStorage.removeItem("omni_stay_logged_in")
    }
  } catch {
    // Ignore errors
  }
}

// Update user profile
export function updateProfile(userId: string, updates: Partial<User>): { success: boolean; message: string } {
  const users = getUsers()
  const userIndex = users.findIndex((u) => u.id === userId)

  if (userIndex === -1) {
    return { success: false, message: "User not found" }
  }

  users[userIndex] = { ...users[userIndex], ...updates }
  saveUsers(users)

  return { success: true, message: "Profile updated successfully" }
}

// Request password reset (sends email in production)
export function requestPasswordReset(email: string): { success: boolean; message: string; resetToken?: string } {
  const users = getUsers()
  const user = users.find((u) => u.email === email)

  if (!user) {
    return { success: false, message: "User not found" }
  }

  // In production, send email with reset link
  // For demo, return a reset token
  const resetToken = encrypt(`${user.id}:${Date.now()}`)

  return {
    success: true,
    message: "Password reset instructions sent to your email",
    resetToken, // In production, this would be sent via email
  }
}

// Reset password with token
export function resetPassword(resetToken: string, newPassword: string): { success: boolean; message: string } {
  try {
    const decrypted = decrypt(resetToken)
    const [userId, timestamp] = decrypted.split(":")

    // Check if token expired (valid for 1 hour)
    if (Date.now() - Number.parseInt(timestamp) > 60 * 60 * 1000) {
      return { success: false, message: "Reset token expired" }
    }

    const users = getUsers()
    const userIndex = users.findIndex((u) => u.id === userId)

    if (userIndex === -1) {
      return { success: false, message: "User not found" }
    }

    users[userIndex].password = encrypt(newPassword)
    saveUsers(users)

    return { success: true, message: "Password reset successful" }
  } catch {
    return { success: false, message: "Invalid reset token" }
  }
}

// Toggle identity visibility
export function toggleIdentityVisibility(userId: string): { success: boolean; message: string; visible?: boolean } {
  const users = getUsers()
  const userIndex = users.findIndex((u) => u.id === userId)

  if (userIndex === -1) {
    return { success: false, message: "User not found" }
  }

  // Toggle visibility status (default is true/visible)
  const currentStatus = users[userIndex].identityVisibilityStatus ?? true
  users[userIndex].identityVisibilityStatus = !currentStatus
  saveUsers(users)

  return {
    success: true,
    message: "Identity visibility updated",
    visible: users[userIndex].identityVisibilityStatus,
  }
}

// Get identity visibility status
export function getIdentityVisibility(userId: string): boolean {
  const users = getUsers()
  const user = users.find((u) => u.id === userId)
  // Default to visible (true) if not set
  return user?.identityVisibilityStatus ?? true
}

export interface DigitalIdentity {
  id: string
  userId: string
  name: string
  type: "personal" | "vehicle" | "corporate" | "property" | "financial" | "access" | "supply" | "ai" | "education"
  idNumber: string
  did: string // Decentralized Identifier
  verified: boolean
  status: "active" | "pending" | "suspended"
  createdAt: string
  updatedAt: string
  additionalInfo?: string
  field1?: string
  field2?: string
  documentName?: string
  showIdentity?: boolean
}

// Get all identities for a user
export function getUserIdentities(userId: string): DigitalIdentity[] {
  if (typeof window === "undefined") return []

  try {
    const encrypted = localStorage.getItem("omni_identities")
    if (!encrypted) return []

    const decrypted = decrypt(encrypted)
    const allIdentities: DigitalIdentity[] = JSON.parse(decrypted)

    return allIdentities.filter((identity) => identity.userId === userId)
  } catch (error) {
    console.error("[v0] Error loading identities:", error)
    return []
  }
}

// Save identity (create or update)
export function saveIdentity(identity: DigitalIdentity): { success: boolean; message: string } {
  try {
    const encrypted = localStorage.getItem("omni_identities")
    let allIdentities: DigitalIdentity[] = []

    if (encrypted) {
      const decrypted = decrypt(encrypted)
      allIdentities = JSON.parse(decrypted)
    }

    const existingIndex = allIdentities.findIndex((i) => i.id === identity.id)

    if (existingIndex >= 0) {
      // Update existing
      allIdentities[existingIndex] = { ...identity, updatedAt: new Date().toISOString() }
    } else {
      // Add new
      allIdentities.push({ ...identity, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
    }

    const encryptedData = encrypt(JSON.stringify(allIdentities))
    localStorage.setItem("omni_identities", encryptedData)

    return { success: true, message: "Identity saved successfully" }
  } catch (error) {
    console.error("[v0] Error saving identity:", error)
    return { success: false, message: "Failed to save identity" }
  }
}

// Delete identity
export function deleteIdentity(identityId: string): { success: boolean; message: string } {
  try {
    const encrypted = localStorage.getItem("omni_identities")
    if (!encrypted) return { success: false, message: "No identities found" }

    const decrypted = decrypt(encrypted)
    let allIdentities: DigitalIdentity[] = JSON.parse(decrypted)

    allIdentities = allIdentities.filter((i) => i.id !== identityId)

    const encryptedData = encrypt(JSON.stringify(allIdentities))
    localStorage.setItem("omni_identities", encryptedData)

    return { success: true, message: "Identity deleted successfully" }
  } catch (error) {
    console.error("[v0] Error deleting identity:", error)
    return { success: false, message: "Failed to delete identity" }
  }
}

// Toggle identity visibility
export function toggleIdentityDisplayStatus(identityId: string): {
  success: boolean
  message: string
  visible?: boolean
} {
  try {
    const encrypted = localStorage.getItem("omni_identities")
    if (!encrypted) return { success: false, message: "No identities found" }

    const decrypted = decrypt(encrypted)
    const allIdentities: DigitalIdentity[] = JSON.parse(decrypted)

    const identity = allIdentities.find((i) => i.id === identityId)
    if (!identity) return { success: false, message: "Identity not found" }

    identity.showIdentity = !identity.showIdentity
    identity.updatedAt = new Date().toISOString()

    const encryptedData = encrypt(JSON.stringify(allIdentities))
    localStorage.setItem("omni_identities", encryptedData)

    return { success: true, message: "Visibility updated", visible: identity.showIdentity }
  } catch (error) {
    console.error("[v0] Error toggling visibility:", error)
    return { success: false, message: "Failed to update visibility" }
  }
}

// Generate unique DID (Decentralized Identifier)
export function generateDID(): string {
  const randomHex = () => Math.random().toString(16).substring(2, 6)
  return `did:omni:0x${randomHex()}...${randomHex()}`
}

export async function saveIdentityToDatabase(
  identity: DigitalIdentity,
): Promise<{ success: boolean; warning?: string; message: string }> {
  const userId = identity.userId

  try {
    debugLogger.info("Save Identity", "Starting identity save process", {
      identityId: identity.id,
      userId,
      identityType: identity.type,
      verified: identity.verified,
    })

    // Step 1: Save identity locally first
    console.log("[v0] Saving identity to localStorage...")
    const localStorageKey = `user_identity_${userId}_${identity.id}`

    try {
      const encryptedIdentity = encrypt(JSON.stringify(identity))
      localStorage.setItem(localStorageKey, encryptedIdentity)
      console.log("[v0] Identity saved locally successfully")

      debugLogger.info("Save Identity", "Identity saved to localStorage", { localStorageKey })
    } catch (localError) {
      console.error("[v0] Failed to save identity locally:", localError)

      debugLogger.error("Save Identity", "Failed to save to localStorage", {
        error: localError instanceof Error ? localError.message : String(localError),
        stack: localError instanceof Error ? localError.stack : undefined,
      })

      return { success: false, message: "Failed to save identity locally" }
    }

    // Step 2: Also update the main identities list
    const mainSaveResult = saveIdentity(identity)
    if (!mainSaveResult.success) {
      console.error("[v0] Failed to save to main identities list")

      debugLogger.error("Save Identity", "Failed to save to main identities list", {
        message: mainSaveResult.message,
      })

      return { success: false, message: "Failed to save to identities list" }
    }

    debugLogger.info("Save Identity", "Identity saved to main list successfully")

    // Step 3: Attempt to POST to backend
    console.log("[v0] Attempting to sync with backend...")
    debugLogger.info("Save Identity", "Attempting backend sync", {
      endpoint: "/api/save-identity",
      payload: { identityId: identity.id, type: identity.type },
    })

    try {
      const response = await fetch("/api/save-identity", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(identity),
        signal: AbortSignal.timeout(10000),
      })

      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Successfully synced with backend:", data)

        debugLogger.info("Save Identity", "Backend sync successful", {
          response: data,
          status: response.status,
        })

        return { success: true, message: "Identity saved and synced with backend" }
      } else {
        const errorData = await response.json().catch(() => ({ error: "Unknown error" }))
        console.warn("[v0] Backend sync failed, keeping local copy:", errorData)

        debugLogger.warn("Save Identity", "Backend sync failed, data saved locally", {
          status: response.status,
          error: errorData,
        })

        return {
          success: true,
          warning: "saved_locally",
          message: "Identity saved locally, backend sync failed",
        }
      }
    } catch (fetchError) {
      console.warn("[v0] Backend unreachable, keeping local copy:", fetchError)

      debugLogger.warn("Save Identity", "Backend unreachable, data saved locally", {
        error: fetchError instanceof Error ? fetchError.message : String(fetchError),
      })

      return {
        success: true,
        warning: "saved_locally",
        message: "Identity saved locally, backend unreachable",
      }
    }
  } catch (error) {
    console.error("[v0] Unexpected error in saveIdentityToDatabase:", error)

    debugLogger.error("Save Identity", "Unexpected error in save process", {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    })

    return {
      success: true,
      warning: "saved_locally",
      message: "Identity saved locally with warnings",
    }
  }
}
