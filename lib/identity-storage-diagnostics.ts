import { loadStoredIdentity, hasStoredIdentity, type StoredIdentityData } from "@/lib/identity-storage"
import { encrypt, decrypt } from "@/lib/auth"

export interface DiagnosticResult {
  success: boolean
  operation: string
  details: string
  data?: any
  error?: string
}

/**
 * Run comprehensive diagnostics on the identity storage system
 */
export async function runIdentityStorageDiagnostics(userId: string): Promise<DiagnosticResult[]> {
  const results: DiagnosticResult[] = []

  console.log("[v0] Starting identity storage diagnostics...")

  // Test 1: Check localStorage availability
  try {
    localStorage.setItem("test_key", "test_value")
    const testValue = localStorage.getItem("test_key")
    localStorage.removeItem("test_key")

    results.push({
      success: testValue === "test_value",
      operation: "localStorage_availability",
      details: "localStorage API is available and working",
      data: { testValue },
    })

    console.log("[v0] ✓ localStorage is available")
  } catch (error) {
    results.push({
      success: false,
      operation: "localStorage_availability",
      details: "localStorage is not available",
      error: error instanceof Error ? error.message : String(error),
    })

    console.error("[v0] ✗ localStorage is NOT available:", error)
    return results
  }

  // Test 2: Check encryption/decryption
  try {
    const testData = JSON.stringify({ test: "data", number: 123 })
    const encrypted = encrypt(testData)
    const decrypted = decrypt(encrypted)

    results.push({
      success: decrypted === testData,
      operation: "encryption_decryption",
      details: "Encryption and decryption working correctly",
      data: { original: testData, encrypted: encrypted.substring(0, 50) + "...", decrypted },
    })

    console.log("[v0] ✓ Encryption/decryption working")
  } catch (error) {
    results.push({
      success: false,
      operation: "encryption_decryption",
      details: "Encryption or decryption failed",
      error: error instanceof Error ? error.message : String(error),
    })

    console.error("[v0] ✗ Encryption/decryption failed:", error)
  }

  // Test 3: Check if user has stored identity
  try {
    const hasIdentity = hasStoredIdentity(userId)

    results.push({
      success: true,
      operation: "check_stored_identity",
      details: hasIdentity ? "User has stored identity" : "No stored identity found",
      data: { hasIdentity, userId },
    })

    console.log(`[v0] ✓ Has stored identity: ${hasIdentity}`)
  } catch (error) {
    results.push({
      success: false,
      operation: "check_stored_identity",
      details: "Failed to check for stored identity",
      error: error instanceof Error ? error.message : String(error),
    })

    console.error("[v0] ✗ Failed to check stored identity:", error)
  }

  // Test 4: Test write operation
  try {
    const testIdentityData: StoredIdentityData = {
      name: "Test User",
      idNumber: "1234567890",
      birthDate: "1990-01-01",
      documentImage: "data:image/png;base64,test",
      lastUpdated: new Date().toISOString(),
    }

    const storageKey = `userIdentity_${userId}`
    const encryptedData = encrypt(JSON.stringify(testIdentityData))
    localStorage.setItem(storageKey, encryptedData)

    // Verify write
    const retrieved = localStorage.getItem(storageKey)
    const writeSuccess = retrieved !== null

    results.push({
      success: writeSuccess,
      operation: "write_test",
      details: writeSuccess ? "Successfully wrote test data to localStorage" : "Failed to write data",
      data: { storageKey, dataSize: encryptedData.length, retrieved: retrieved ? "Data found" : "No data" },
    })

    console.log(`[v0] ✓ Write test: ${writeSuccess ? "SUCCESS" : "FAILED"}`)
  } catch (error) {
    results.push({
      success: false,
      operation: "write_test",
      details: "Failed to write test data",
      error: error instanceof Error ? error.message : String(error),
    })

    console.error("[v0] ✗ Write test failed:", error)
  }

  // Test 5: Test read operation
  try {
    const loadedData = loadStoredIdentity(userId)

    results.push({
      success: loadedData !== null,
      operation: "read_test",
      details: loadedData ? "Successfully read data from localStorage" : "No data found or read failed",
      data: loadedData
        ? {
            name: loadedData.name,
            idNumber: loadedData.idNumber,
            hasDocument: !!loadedData.documentImage,
            lastUpdated: loadedData.lastUpdated,
          }
        : null,
    })

    console.log(`[v0] ✓ Read test: ${loadedData ? "SUCCESS" : "NO DATA"}`)
  } catch (error) {
    results.push({
      success: false,
      operation: "read_test",
      details: "Failed to read data",
      error: error instanceof Error ? error.message : String(error),
    })

    console.error("[v0] ✗ Read test failed:", error)
  }

  // Test 6: List all identity-related keys in localStorage
  try {
    const identityKeys: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith("userIdentity_")) {
        identityKeys.push(key)
      }
    }

    results.push({
      success: true,
      operation: "list_identity_keys",
      details: `Found ${identityKeys.length} identity key(s) in localStorage`,
      data: { keys: identityKeys, count: identityKeys.length },
    })

    console.log(`[v0] ✓ Found ${identityKeys.length} identity keys:`, identityKeys)
  } catch (error) {
    results.push({
      success: false,
      operation: "list_identity_keys",
      details: "Failed to list identity keys",
      error: error instanceof Error ? error.message : String(error),
    })

    console.error("[v0] ✗ Failed to list keys:", error)
  }

  console.log("[v0] Diagnostics completed. Results:", results)

  return results
}

/**
 * Generate a diagnostic report as formatted text
 */
export function generateDiagnosticReport(results: DiagnosticResult[]): string {
  let report = "=== Identity Storage Diagnostic Report ===\n\n"

  results.forEach((result, index) => {
    report += `${index + 1}. ${result.operation}\n`
    report += `   Status: ${result.success ? "✓ PASS" : "✗ FAIL"}\n`
    report += `   Details: ${result.details}\n`

    if (result.data) {
      report += `   Data: ${JSON.stringify(result.data, null, 2)}\n`
    }

    if (result.error) {
      report += `   Error: ${result.error}\n`
    }

    report += "\n"
  })

  const passedTests = results.filter((r) => r.success).length
  const totalTests = results.length

  report += `Summary: ${passedTests}/${totalTests} tests passed\n`

  return report
}
