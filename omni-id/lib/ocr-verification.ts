"use client"

import Tesseract from "tesseract.js"
import { debugLogger } from "@/lib/debug-logger"

export interface OCRResult {
  success: boolean
  extractedIdNumber: string | null
  extractedID: string | null
  match: boolean
  confidence: number
  message: string
}

// Utility function to add timeout to promises
function withTimeout<T>(promise: Promise<T>, timeoutMs: number, timeoutMessage: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(timeoutMessage)), timeoutMs)),
  ])
}

export async function extractIdNumberFromImage(
  imageFile: File,
  enteredID: string,
  language = "ara",
  region = "JO",
): Promise<OCRResult> {
  try {
    debugLogger.info("OCR", "Starting OCR verification", {
      fileName: imageFile.name,
      fileSize: imageFile.size,
      enteredID,
      language,
      region,
    })

    console.log("[v0] Starting Tesseract OCR extraction for ID verification")
    console.log(`[v0] OCR Configuration - Language: ${language}, Region: ${region}`)

    const imageUrl = URL.createObjectURL(imageFile)

    const { data } = await withTimeout(
      Tesseract.recognize(imageUrl, "ara+eng", {
        logger: (m) => {
          if (m.status === "recognizing text") {
            console.log(`[v0] OCR Progress: ${Math.round(m.progress * 100)}%`)
          }
        },
      }),
      10000,
      "OCR extraction timed out",
    )

    URL.revokeObjectURL(imageUrl)

    const extractedText = data.text.toLowerCase()
    console.log("[v0] Extracted Text:", extractedText)

    const extractedID = extractIdFromText(extractedText, region)
    console.log("[v0] Extracted ID Number:", extractedID)

    debugLogger.info("OCR", "OCR extraction completed", {
      extractedText: extractedText.substring(0, 100),
      extractedID,
      confidence: data.confidence,
    })

    const normalizedExtracted = normalizeIdNumber(extractedID || "")
    const normalizedEntered = normalizeIdNumber(enteredID)

    const match = normalizedExtracted === normalizedEntered && normalizedExtracted.length > 0

    const confidence = Math.round(data.confidence)

    console.log("[v0] OCR Comparison:", {
      extracted: normalizedExtracted,
      entered: normalizedEntered,
      match,
      confidence,
    })

    debugLogger.info("OCR", "OCR comparison completed", {
      normalizedExtracted,
      normalizedEntered,
      match,
      confidence,
    })

    if (!match) {
      debugLogger.warn("OCR", "ID mismatch detected", {
        extracted: normalizedExtracted,
        entered: normalizedEntered,
      })

      return {
        success: true,
        extractedIdNumber: extractedID,
        extractedID: extractedID,
        match: false,
        confidence,
        message: "The ID number does not match the uploaded ID card. Please check your entry.",
      }
    }

    debugLogger.info("OCR", "ID verified successfully", { confidence })

    return {
      success: true,
      extractedIdNumber: extractedID,
      extractedID: extractedID,
      match: true,
      confidence,
      message: "ID number verified successfully",
    }
  } catch (error) {
    console.error("[v0] Tesseract OCR extraction error:", error)

    debugLogger.error("OCR", "OCR extraction failed", {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    })

    if (error instanceof Error && error.message === "OCR extraction timed out") {
      console.log("[v0] Verification timed out or failed gracefully")
      return {
        success: false,
        extractedIdNumber: null,
        extractedID: null,
        match: false,
        confidence: 0,
        message: "Verification timed out. Please try again.",
      }
    }

    return {
      success: false,
      extractedIdNumber: null,
      extractedID: null,
      match: false,
      confidence: 0,
      message: "Failed to extract ID number from image. Please verify manually.",
    }
  }
}

function extractIdFromText(text: string, region: string): string | null {
  // Remove all whitespace and normalize
  const cleanText = text.replace(/\s+/g, "")

  if (region === "JO") {
    // Jordanian national ID pattern: 10 digits
    const jordanIdPattern = /\b\d{10}\b/g
    const matches = cleanText.match(jordanIdPattern)
    if (matches && matches.length > 0) {
      return matches[0]
    }
  }

  // Generic ID pattern: look for sequences of 8-15 digits
  const genericIdPattern = /\b\d{8,15}\b/g
  const matches = cleanText.match(genericIdPattern)

  if (matches && matches.length > 0) {
    // Return the longest match (likely to be the ID number)
    return matches.reduce((longest, current) => (current.length > longest.length ? current : longest))
  }

  return null
}

export function normalizeIdNumber(idNumber: string): string {
  // Remove spaces, dashes, dots, and convert to uppercase for comparison
  return idNumber
    .replace(/[\s\-.]/g, "")
    .toUpperCase()
    .trim()
}

export async function verifyIdentityData(imageFile: File, formData: any): Promise<OCRResult> {
  try {
    const imageUrl = URL.createObjectURL(imageFile)

    const { data } = await withTimeout(
      Tesseract.recognize(imageUrl, "ara+eng", {
        logger: (m) => {
          if (m.status === "recognizing text") {
            console.log(`[v0] Verification Progress: ${Math.round(m.progress * 100)}%`)
          }
        },
      }),
      10000,
      "Verification timed out",
    )

    URL.revokeObjectURL(imageUrl)

    const extracted = data.text.toLowerCase()
    console.log("[v0] Full OCR Text for Verification:", extracted)

    // Check for name match
    const isNameValid = formData.name ? extracted.includes(formData.name.toLowerCase()) : true

    // Check for ID match
    const isIdValid = formData.nationalId
      ? extracted.includes(formData.nationalId.toString()) ||
        extracted.replace(/\s/g, "").includes(formData.nationalId.toString())
      : true

    // Check for birth date match
    const isDateValid = formData.birthDate ? extracted.includes(formData.birthDate.replace(/-/g, "")) : true

    if (!isNameValid || !isIdValid || !isDateValid) {
      return {
        success: false,
        extractedIdNumber: null,
        extractedID: null,
        match: false,
        confidence: Math.round(data.confidence),
        message: "البيانات لا تتطابق مع صورة الهوية",
      }
    }

    return {
      success: true,
      extractedIdNumber: formData.nationalId,
      extractedID: formData.nationalId,
      match: true,
      confidence: Math.round(data.confidence),
      message: "تم التحقق بنجاح",
    }
  } catch (error) {
    console.error("[v0] Verification error:", error)

    return {
      success: false,
      extractedIdNumber: null,
      extractedID: null,
      match: false,
      confidence: 0,
      message: "Unable to verify document. Please retry.",
    }
  }
}
