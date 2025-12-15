"use client"

import { decrypt } from "@/lib/auth"

export interface RecoveryReport {
  hasIssues: boolean
  issues: string[]
  recovered: boolean
  dataLost: string[]
}

// Validate and recover localStorage data
export function validateAndRecoverStorage(): RecoveryReport {
  const report: RecoveryReport = {
    hasIssues: false,
    issues: [],
    recovered: false,
    dataLost: [],
  }

  if (typeof window === "undefined") return report

  console.log("[v0] Starting storage validation and recovery")

  // Check all Omni ID storage keys
  const storageKeys = [
    "omni_users",
    "omni_session",
    "omni_stay_logged_in",
    "omni_identities",
    "omni_robots",
    "omni_transactions",
    "omni_wallet",
    "omni_settings",
    "omni_welcome_shown",
  ]

  for (const key of storageKeys) {
    try {
      const value = localStorage.getItem(key)
      if (!value) continue

      // Try to decrypt if it's an encrypted key
      if (key.includes("users") || key.includes("session") || key.includes("wallet") || key.includes("transactions")) {
        try {
          const decrypted = decrypt(value)
          JSON.parse(decrypted) // Validate JSON
          console.log(`[v0] ✓ ${key} is valid`)
        } catch (decryptError) {
          console.error(`[v0] ✗ ${key} is corrupted (decryption failed)`)
          report.hasIssues = true
          report.issues.push(`${key}: Decryption failed`)

          // Try to recover or clear
          localStorage.removeItem(key)
          report.dataLost.push(key)
          report.recovered = true
        }
      } else {
        // Non-encrypted keys, just validate JSON if applicable
        if (key !== "omni_stay_logged_in" && key !== "omni_welcome_shown") {
          try {
            JSON.parse(value)
            console.log(`[v0] ✓ ${key} is valid`)
          } catch (jsonError) {
            console.error(`[v0] ✗ ${key} is corrupted (invalid JSON)`)
            report.hasIssues = true
            report.issues.push(`${key}: Invalid JSON`)
            localStorage.removeItem(key)
            report.dataLost.push(key)
            report.recovered = true
          }
        }
      }
    } catch (error) {
      console.error(`[v0] Error validating ${key}:`, error)
      report.hasIssues = true
      report.issues.push(`${key}: Validation error`)
      localStorage.removeItem(key)
      report.dataLost.push(key)
      report.recovered = true
    }
  }

  // Also check sessionStorage
  try {
    const sessionData = sessionStorage.getItem("omni_session")
    if (sessionData) {
      try {
        const decrypted = decrypt(sessionData)
        JSON.parse(decrypted)
        console.log("[v0] ✓ Session storage is valid")
      } catch {
        console.error("[v0] ✗ Session storage is corrupted")
        sessionStorage.removeItem("omni_session")
        report.hasIssues = true
        report.issues.push("Session storage: Corrupted")
        report.recovered = true
      }
    }
  } catch (error) {
    console.error("[v0] Error checking session storage:", error)
  }

  if (report.hasIssues) {
    console.log("[v0] Recovery report:", report)
  } else {
    console.log("[v0] All storage data is valid")
  }

  return report
}

// Clear all app data (nuclear option)
export function clearAllAppData(): void {
  console.log("[v0] Clearing all app data")

  if (typeof window === "undefined") return

  // Clear localStorage
  const keysToRemove = Object.keys(localStorage).filter((key) => key.startsWith("omni_"))
  keysToRemove.forEach((key) => {
    localStorage.removeItem(key)
    console.log(`[v0] Removed ${key}`)
  })

  // Clear sessionStorage
  sessionStorage.clear()

  console.log("[v0] All app data cleared")
}

// Export user data for backup
export function exportUserData(): string | null {
  if (typeof window === "undefined") return null

  try {
    const data: Record<string, any> = {}

    // Export all omni_ keys
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith("omni_")) {
        data[key] = localStorage.getItem(key)
      }
    })

    return JSON.stringify(data, null, 2)
  } catch (error) {
    console.error("[v0] Error exporting data:", error)
    return null
  }
}

// Import user data from backup
export function importUserData(jsonData: string): { success: boolean; message: string } {
  if (typeof window === "undefined") return { success: false, message: "Not in browser environment" }

  try {
    const data = JSON.parse(jsonData)

    // Validate data structure
    if (typeof data !== "object" || data === null) {
      return { success: false, message: "Invalid data format" }
    }

    // Import each key
    let imported = 0
    for (const [key, value] of Object.entries(data)) {
      if (key.startsWith("omni_") && typeof value === "string") {
        localStorage.setItem(key, value)
        imported++
      }
    }

    console.log(`[v0] Imported ${imported} data items`)
    return { success: true, message: `Successfully imported ${imported} items` }
  } catch (error) {
    console.error("[v0] Error importing data:", error)
    return { success: false, message: "Failed to import data" }
  }
}

// Check if app is in a broken state
export function isAppBroken(): boolean {
  if (typeof window === "undefined") return false

  try {
    // Try to access critical storage
    const session = localStorage.getItem("omni_session") || sessionStorage.getItem("omni_session")
    if (session) {
      decrypt(session)
    }

    const users = localStorage.getItem("omni_users")
    if (users) {
      decrypt(users)
    }

    return false
  } catch {
    return true
  }
}
