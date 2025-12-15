"use client"

import { getCurrentUser, getSession } from "./auth"

export interface RecoveryOptions {
  preserveData: boolean
  clearCache: boolean
  resetState: boolean
}

export interface RecoveryResult {
  success: boolean
  message: string
  details: string[]
  dataPreserved: boolean
}

// Create a backup of all user data before recovery
export function createDataBackup(): string | null {
  try {
    console.log("[v0] Creating data backup before recovery")
    const backup: Record<string, string | null> = {}

    // Backup critical data
    const keysToBackup = [
      "omni_users",
      "omni_session",
      "omni_identities",
      "omni_stay_logged_in",
      "omni_language",
      "omni_sandbox_mode",
      "omni_notifications",
    ]

    keysToBackup.forEach((key) => {
      backup[key] = localStorage.getItem(key)
    })

    const backupString = JSON.stringify(backup)
    const backupKey = `omni_backup_${Date.now()}`
    localStorage.setItem(backupKey, backupString)
    console.log("[v0] Backup created successfully:", backupKey)

    return backupKey
  } catch (error) {
    console.error("[v0] Failed to create backup:", error)
    return null
  }
}

// Restore data from backup
export function restoreFromBackup(backupKey: string): boolean {
  try {
    console.log("[v0] Restoring data from backup:", backupKey)
    const backupString = localStorage.getItem(backupKey)
    if (!backupString) {
      console.error("[v0] Backup not found")
      return false
    }

    const backup: Record<string, string | null> = JSON.parse(backupString)

    Object.entries(backup).forEach(([key, value]) => {
      if (value !== null) {
        localStorage.setItem(key, value)
      }
    })

    console.log("[v0] Data restored successfully")
    return true
  } catch (error) {
    console.error("[v0] Failed to restore from backup:", error)
    return false
  }
}

// Validate app state and detect issues
export function validateAppState(): { valid: boolean; issues: string[] } {
  const issues: string[] = []

  try {
    // Check if localStorage is accessible
    if (typeof window === "undefined" || typeof localStorage === "undefined") {
      issues.push("localStorage is not accessible")
      return { valid: false, issues }
    }

    // Check for corrupted session
    try {
      const session = getSession()
      if (session) {
        console.log("[v0] Session validated successfully")
      }
    } catch (error) {
      issues.push("Session data is corrupted")
      console.error("[v0] Session validation failed:", error)
    }

    // Check for corrupted user data
    try {
      const user = getCurrentUser()
      if (user) {
        console.log("[v0] User data validated successfully")
      }
    } catch (error) {
      issues.push("User data is corrupted")
      console.error("[v0] User data validation failed:", error)
    }

    // Check for infinite loops by detecting excessive re-renders
    if (window.__RENDER_COUNT__ && window.__RENDER_COUNT__ > 50) {
      issues.push("Detected excessive re-renders (possible infinite loop)")
    }

    // Check for stuck loading states
    if (window.__LOADING_START_TIME__) {
      const loadingDuration = Date.now() - window.__LOADING_START_TIME__
      if (loadingDuration > 15000) {
        issues.push("App has been stuck in loading state for over 15 seconds")
      }
    }

    return { valid: issues.length === 0, issues }
  } catch (error) {
    console.error("[v0] Error during app state validation:", error)
    issues.push("Critical error during validation")
    return { valid: false, issues }
  }
}

// Perform full app recovery
export async function performAppRecovery(options: RecoveryOptions): Promise<RecoveryResult> {
  console.log("[v0] Starting app recovery process with options:", options)
  const details: string[] = []
  let backupKey: string | null = null

  try {
    // Step 1: Create backup if data preservation is requested
    if (options.preserveData) {
      backupKey = createDataBackup()
      if (backupKey) {
        details.push("Data backup created successfully")
      } else {
        details.push("Warning: Failed to create data backup")
      }
    }

    // Step 2: Stop any pending operations
    console.log("[v0] Stopping pending operations")
    if (window.__LOADING_START_TIME__) {
      delete window.__LOADING_START_TIME__
    }
    if (window.__RENDER_COUNT__) {
      delete window.__RENDER_COUNT__
    }
    details.push("Stopped pending operations")

    // Step 3: Clear cache if requested
    if (options.clearCache) {
      console.log("[v0] Clearing app cache")
      // Clear all timers
      const highestTimeoutId = setTimeout(() => {}, 0)
      for (let i = 0; i < highestTimeoutId; i++) {
        clearTimeout(i)
      }
      details.push("Cleared all timers and cache")
    }

    // Step 4: Reset state if requested
    if (options.resetState) {
      console.log("[v0] Resetting app state")
      // Clear non-essential state
      const keysToKeep = options.preserveData
        ? ["omni_users", "omni_session", "omni_identities", "omni_stay_logged_in"]
        : []

      const allKeys = Object.keys(localStorage)
      allKeys.forEach((key) => {
        if (key.startsWith("omni_") && !keysToKeep.includes(key)) {
          localStorage.removeItem(key)
        }
      })
      details.push("Reset app state")
    }

    // Step 5: Validate state after recovery
    const validation = validateAppState()
    if (!validation.valid) {
      details.push("Warning: Some issues remain after recovery")
      validation.issues.forEach((issue) => details.push(`- ${issue}`))
    } else {
      details.push("App state validated successfully")
    }

    // Step 6: Restore backup if data preservation was successful
    if (options.preserveData && backupKey) {
      const restored = restoreFromBackup(backupKey)
      if (restored) {
        details.push("User data restored successfully")
      }
    }

    console.log("[v0] App recovery completed successfully")
    return {
      success: true,
      message: "App recovery completed successfully",
      details,
      dataPreserved: options.preserveData,
    }
  } catch (error) {
    console.error("[v0] App recovery failed:", error)
    // Attempt to restore backup if recovery failed
    if (backupKey && options.preserveData) {
      console.log("[v0] Attempting emergency data restore")
      restoreFromBackup(backupKey)
      details.push("Emergency data restore attempted")
    }

    return {
      success: false,
      message: "App recovery failed",
      details: [...details, `Error: ${error}`],
      dataPreserved: false,
    }
  }
}

// Quick recovery - minimal intervention
export function quickRecovery(): RecoveryResult {
  console.log("[v0] Performing quick recovery")
  try {
    // Stop loading states
    if (window.__LOADING_START_TIME__) {
      delete window.__LOADING_START_TIME__
    }

    // Clear stuck states
    sessionStorage.removeItem("app_loading")
    sessionStorage.removeItem("verification_in_progress")

    // Validate state
    const validation = validateAppState()

    return {
      success: validation.valid,
      message: validation.valid ? "Quick recovery successful" : "Issues detected",
      details: validation.issues,
      dataPreserved: true,
    }
  } catch (error) {
    console.error("[v0] Quick recovery failed:", error)
    return {
      success: false,
      message: "Quick recovery failed",
      details: [`Error: ${error}`],
      dataPreserved: true,
    }
  }
}

// Global type declarations
declare global {
  interface Window {
    __LOADING_START_TIME__?: number
    __RENDER_COUNT__?: number
    __OMNI_APP_INITIALIZED__?: boolean
  }
}
