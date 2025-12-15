"use client"

/**
 * Smart Safe Recovery System
 * Handles critical app failures and stuck states with graceful recovery
 */

declare global {
  interface Window {
    loading?: boolean
    __OMNI_APP_INITIALIZED__?: boolean
  }
}

interface RecoveryResult {
  success: boolean
  method: string
  message: string
  timestamp: number
}

/**
 * Performs safe app recovery by stopping pending operations and reloading
 */
export async function performSafeRecovery(): Promise<RecoveryResult> {
  console.log("[v0] 🩵 Starting Safe Recovery Mode...")

  const result: RecoveryResult = {
    success: false,
    method: "unknown",
    message: "",
    timestamp: Date.now(),
  }

  try {
    // Step 1: Stop any pending verification or loading processes
    if (window.loading === true) {
      console.log("[v0] Stopping pending loading processes")
      window.loading = false
    }

    // Step 2: Clear any stuck intervals or timeouts
    const highestTimeoutId = setTimeout(() => {}, 0)
    for (let i = 0; i < highestTimeoutId; i++) {
      clearTimeout(i)
      clearInterval(i)
    }
    console.log("[v0] Cleared all timers and intervals")

    // Step 3: Clean up DOM root if needed
    const root = document.getElementById("root")
    if (root && root.innerHTML.trim() === "") {
      console.log("[v0] Root element is empty, will trigger full reload")
      result.method = "full-reload"
      result.message = "Root element was empty, performing full reload"
      window.location.reload()
      return result
    }

    // Step 4: Check if React is responsive
    const reactRoot = document.querySelector("[data-reactroot], [data-react-root]")
    if (!reactRoot) {
      console.log("[v0] React root not found, attempting soft reload")
      result.method = "soft-reload"
      result.message = "React root missing, performing soft reload"

      // Try to re-initialize if init function exists
      if (window.__OMNI_APP_INITIALIZED__) {
        window.__OMNI_APP_INITIALIZED__ = false
      }

      window.location.reload()
      return result
    }

    // Step 5: If everything looks OK, just clear the loading state
    console.log("[v0] ✅ App structure intact, clearing stuck states")
    result.success = true
    result.method = "state-reset"
    result.message = "Successfully reset app state"

    // Dispatch custom event to notify app of recovery
    window.dispatchEvent(new CustomEvent("app-recovery-complete", { detail: result }))

    return result
  } catch (error) {
    console.error("[v0] ⚠️ Critical recovery failure:", error)
    result.success = false
    result.method = "error"
    result.message = error instanceof Error ? error.message : "Unknown error"

    // Last resort: force reload
    try {
      window.location.reload()
    } catch (reloadError) {
      console.error("[v0] ❌ Cannot reload page:", reloadError)
      result.message = "Failed to reload page"
    }

    return result
  }
}

/**
 * Checks if app is in a stuck state
 */
export function isAppStuck(): boolean {
  // Check if loading has been true for too long
  if (window.loading === true) {
    const loadingDuration = sessionStorage.getItem("loading_start_time")
    if (loadingDuration) {
      const duration = Date.now() - Number.parseInt(loadingDuration)
      if (duration > 10000) {
        // Loading for more than 10 seconds
        console.log("[v0] App appears stuck in loading state")
        return true
      }
    }
  }

  // Check if root is empty
  const root = document.getElementById("root")
  if (root && root.innerHTML.trim() === "") {
    console.log("[v0] App root is empty")
    return true
  }

  return false
}

/**
 * Auto-recovery: Watches for stuck states and recovers automatically
 */
export function enableAutoRecovery(): () => void {
  console.log("[v0] Enabling auto-recovery system")

  const checkInterval = setInterval(() => {
    if (isAppStuck()) {
      console.log("[v0] Stuck state detected, initiating auto-recovery")
      performSafeRecovery()
      clearInterval(checkInterval)
    }
  }, 5000) // Check every 5 seconds

  // Return cleanup function
  return () => {
    console.log("[v0] Disabling auto-recovery system")
    clearInterval(checkInterval)
  }
}

/**
 * Records loading start time for stuck detection
 */
export function markLoadingStart(): void {
  if (typeof window === "undefined") return
  sessionStorage.setItem("loading_start_time", Date.now().toString())
  window.loading = true
}

/**
 * Clears loading state
 */
export function markLoadingComplete(): void {
  if (typeof window === "undefined") return
  sessionStorage.removeItem("loading_start_time")
  window.loading = false
}
