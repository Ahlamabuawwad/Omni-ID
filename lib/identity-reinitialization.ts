import { encrypt, decrypt, type DigitalIdentity, getUserIdentities, saveIdentity } from "@/lib/auth"
import { debugLogger } from "@/lib/debug-logger"

export interface ReinitializationResult {
  success: boolean
  message: string
  backedUpIdentities: number
  restoredIdentities: number
  errors: string[]
}

/**
 * Backup current identity data before reinitialization
 */
export function backupIdentityData(userId: string): {
  success: boolean
  backup: string | null
  identityCount: number
} {
  try {
    console.log("[v0] Starting identity data backup for user:", userId)
    debugLogger.info("Identity Backup", "Starting backup process", { userId })

    // Get all user identities
    const identities = getUserIdentities(userId)
    console.log(`[v0] Found ${identities.length} identities to backup`)

    if (identities.length === 0) {
      return { success: true, backup: null, identityCount: 0 }
    }

    // Create backup object with timestamp
    const backupData = {
      userId,
      timestamp: new Date().toISOString(),
      identityCount: identities.length,
      identities,
    }

    // Encrypt backup data for security
    const backupString = JSON.stringify(backupData)
    const encryptedBackup = encrypt(backupString)

    // Save backup to localStorage with timestamp
    const backupKey = `omni_identity_backup_${userId}_${Date.now()}`
    localStorage.setItem(backupKey, encryptedBackup)

    console.log(`[v0] Successfully backed up ${identities.length} identities`)
    debugLogger.info("Identity Backup", "Backup completed successfully", {
      identityCount: identities.length,
      backupKey,
    })

    return {
      success: true,
      backup: encryptedBackup,
      identityCount: identities.length,
    }
  } catch (error) {
    console.error("[v0] Error backing up identity data:", error)
    debugLogger.error("Identity Backup", "Backup failed", {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    })

    return {
      success: false,
      backup: null,
      identityCount: 0,
    }
  }
}

/**
 * Restore identity data from backup
 */
export function restoreIdentityData(
  userId: string,
  encryptedBackup: string,
): {
  success: boolean
  restoredCount: number
  errors: string[]
} {
  const errors: string[] = []

  try {
    console.log("[v0] Starting identity data restoration for user:", userId)
    debugLogger.info("Identity Restore", "Starting restore process", { userId })

    // Decrypt and parse backup data
    const decryptedBackup = decrypt(encryptedBackup)
    const backupData = JSON.parse(decryptedBackup)

    // Validate backup data structure
    if (!backupData.identities || !Array.isArray(backupData.identities)) {
      throw new Error("Invalid backup data structure")
    }

    if (backupData.userId !== userId) {
      throw new Error("Backup does not match current user")
    }

    console.log(`[v0] Found ${backupData.identities.length} identities in backup`)

    // Restore each identity
    let restoredCount = 0
    for (const identity of backupData.identities as DigitalIdentity[]) {
      try {
        const result = saveIdentity(identity)
        if (result.success) {
          restoredCount++
          console.log(`[v0] Restored identity: ${identity.name} (${identity.type})`)
        } else {
          errors.push(`Failed to restore ${identity.name}: ${result.message}`)
        }
      } catch (identityError) {
        const errorMsg = `Error restoring ${identity.name}: ${identityError instanceof Error ? identityError.message : String(identityError)}`
        errors.push(errorMsg)
        console.error("[v0]", errorMsg)
      }
    }

    console.log(`[v0] Restoration complete: ${restoredCount}/${backupData.identities.length} identities restored`)
    debugLogger.info("Identity Restore", "Restore completed", {
      totalIdentities: backupData.identities.length,
      restoredCount,
      errorCount: errors.length,
    })

    return {
      success: restoredCount > 0,
      restoredCount,
      errors,
    }
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    errors.push(errorMsg)
    console.error("[v0] Error restoring identity data:", error)
    debugLogger.error("Identity Restore", "Restore failed", {
      error: errorMsg,
      stack: error instanceof Error ? error.stack : undefined,
    })

    return {
      success: false,
      restoredCount: 0,
      errors,
    }
  }
}

/**
 * Reinitialize user identity system - backup, clear, and restore
 */
export async function reinitializeUserIdentity(userId: string): Promise<ReinitializationResult> {
  const errors: string[] = []

  try {
    console.log("[v0] Starting user identity reinitialization for user:", userId)
    debugLogger.info("Identity Reinitialization", "Starting reinitialization process", { userId })

    // Step 1: Backup current identity data
    const backupResult = backupIdentityData(userId)

    if (!backupResult.success && backupResult.identityCount > 0) {
      errors.push("Failed to create backup")
      return {
        success: false,
        message: "Failed to backup identity data",
        backedUpIdentities: 0,
        restoredIdentities: 0,
        errors,
      }
    }

    console.log(`[v0] Backup complete: ${backupResult.identityCount} identities backed up`)

    // Step 2: Clear corrupted identity storage (if exists)
    try {
      const identityStorage = localStorage.getItem("omni_identities")
      if (identityStorage) {
        // Try to validate current storage
        try {
          const decrypted = decrypt(identityStorage)
          JSON.parse(decrypted)
          console.log("[v0] Current identity storage is valid")
        } catch {
          console.log("[v0] Current identity storage is corrupted, clearing...")
          localStorage.removeItem("omni_identities")
          debugLogger.warn("Identity Reinitialization", "Cleared corrupted identity storage")
        }
      }

      // Clear user-specific identity keys
      const keysToRemove: string[] = []
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key && key.startsWith(`user_identity_${userId}_`)) {
          keysToRemove.push(key)
        }
      }

      keysToRemove.forEach((key) => {
        localStorage.removeItem(key)
        console.log(`[v0] Cleared: ${key}`)
      })

      debugLogger.info("Identity Reinitialization", "Cleared old identity data", {
        keysCleared: keysToRemove.length,
      })
    } catch (clearError) {
      console.warn("[v0] Error clearing old data:", clearError)
      // Continue anyway
    }

    // Step 3: Restore backed up identities
    let restoredCount = 0
    if (backupResult.backup && backupResult.identityCount > 0) {
      const restoreResult = restoreIdentityData(userId, backupResult.backup)
      restoredCount = restoreResult.restoredCount
      errors.push(...restoreResult.errors)

      console.log(`[v0] Restoration complete: ${restoredCount} identities restored`)
    }

    // Step 4: Verify restoration
    const currentIdentities = getUserIdentities(userId)
    console.log(`[v0] Verification: ${currentIdentities.length} identities now in storage`)

    debugLogger.info("Identity Reinitialization", "Reinitialization completed", {
      backedUpIdentities: backupResult.identityCount,
      restoredIdentities: restoredCount,
      currentIdentities: currentIdentities.length,
      hadErrors: errors.length > 0,
    })

    return {
      success: true,
      message:
        restoredCount > 0
          ? `Successfully reinitialized ${restoredCount} identities`
          : "Identity system reinitialized (no identities found)",
      backedUpIdentities: backupResult.identityCount,
      restoredIdentities: restoredCount,
      errors,
    }
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    errors.push(errorMsg)
    console.error("[v0] Error during identity reinitialization:", error)
    debugLogger.error("Identity Reinitialization", "Reinitialization failed", {
      error: errorMsg,
      stack: error instanceof Error ? error.stack : undefined,
    })

    return {
      success: false,
      message: "Failed to reinitialize identity system",
      backedUpIdentities: 0,
      restoredIdentities: 0,
      errors,
    }
  }
}

/**
 * Get list of available backups for a user
 */
export function getAvailableBackups(userId: string): Array<{
  key: string
  timestamp: string
  identityCount: number
}> {
  const backups: Array<{ key: string; timestamp: string; identityCount: number }> = []

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith(`omni_identity_backup_${userId}_`)) {
        try {
          const encryptedBackup = localStorage.getItem(key)
          if (encryptedBackup) {
            const decrypted = decrypt(encryptedBackup)
            const backupData = JSON.parse(decrypted)

            backups.push({
              key,
              timestamp: backupData.timestamp,
              identityCount: backupData.identityCount,
            })
          }
        } catch {
          // Skip invalid backups
        }
      }
    }

    // Sort by timestamp (newest first)
    backups.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  } catch (error) {
    console.error("[v0] Error getting available backups:", error)
  }

  return backups
}
