import { encrypt, decrypt, type DigitalIdentity } from "@/lib/auth"

export interface StoredIdentityData {
  name: string
  idNumber: string
  birthDate: string
  documentImage: string
  lastUpdated: string
}

/**
 * Save identity data to localStorage with comparison
 * Returns true if data matches existing, false if mismatch detected
 */
export async function saveIdentityWithComparison(
  userId: string,
  identityData: DigitalIdentity,
  documentImage?: string,
): Promise<{ success: boolean; mismatch: boolean; message: string }> {
  try {
    const storageKey = `userIdentity_${userId}`

    const existingEncrypted = localStorage.getItem(storageKey)

    if (existingEncrypted) {
      try {
        const existingDecrypted = decrypt(existingEncrypted)
        const existingData: StoredIdentityData = JSON.parse(existingDecrypted)

        console.log("[v0] Comparing with existing identity data")

        const nameMatch = existingData.name === identityData.name
        const idMatch = existingData.idNumber === identityData.idNumber
        const birthDateMatch = existingData.birthDate === identityData.additionalInfo
        const documentMatch = !documentImage || existingData.documentImage === documentImage

        console.log("[v0] Field comparison:", {
          nameMatch,
          idMatch,
          birthDateMatch,
          documentMatch,
        })

        if (!nameMatch || !idMatch || !birthDateMatch || !documentMatch) {
          console.warn("[v0] Data mismatch detected!")
          return {
            success: false,
            mismatch: true,
            message: "Data mismatch detected. Please verify your information.",
          }
        }

        console.log("[v0] All fields match existing data")
      } catch (error) {
        console.warn("[v0] Could not decrypt existing data, will overwrite:", error)
      }
    }

    const dataToStore: StoredIdentityData = {
      name: identityData.name,
      idNumber: identityData.idNumber,
      birthDate: identityData.additionalInfo || "",
      documentImage: documentImage || "",
      lastUpdated: new Date().toISOString(),
    }

    const encryptedData = encrypt(JSON.stringify(dataToStore))
    localStorage.setItem(storageKey, encryptedData)

    console.log("[v0] Identity data saved successfully to localStorage")

    return {
      success: true,
      mismatch: false,
      message: "Identity verified and saved successfully.",
    }
  } catch (error) {
    console.error("[v0] Error saving identity with comparison:", error)
    return {
      success: false,
      mismatch: false,
      message: "Failed to save identity data.",
    }
  }
}

/**
 * Load identity data from localStorage on app start
 */
export function loadStoredIdentity(userId: string): StoredIdentityData | null {
  try {
    const storageKey = `userIdentity_${userId}`
    const encryptedData = localStorage.getItem(storageKey)

    if (!encryptedData) {
      console.log("[v0] No stored identity data found for user")
      return null
    }

    const decryptedData = decrypt(encryptedData)
    const identityData: StoredIdentityData = JSON.parse(decryptedData)

    console.log("[v0] Loaded stored identity data from localStorage")

    return identityData
  } catch (error) {
    console.error("[v0] Error loading stored identity:", error)
    return null
  }
}

/**
 * Check if user has stored identity data
 */
export function hasStoredIdentity(userId: string): boolean {
  const storageKey = `userIdentity_${userId}`
  return localStorage.getItem(storageKey) !== null
}

/**
 * Clear stored identity data
 */
export function clearStoredIdentity(userId: string): void {
  const storageKey = `userIdentity_${userId}`
  localStorage.removeItem(storageKey)
  console.log("[v0] Cleared stored identity data")
}
