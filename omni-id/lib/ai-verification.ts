"use client"

import { generateText } from "ai"
import type { DigitalIdentity } from "@/lib/auth"
import { debugLogger } from "@/lib/debug-logger"

export interface VerificationResult {
  success: boolean
  verified: boolean
  score: number // 0-100
  issues: VerificationIssue[]
  suggestions: string[]
  message: string
}

export interface VerificationIssue {
  field: string
  severity: "error" | "warning" | "info"
  message: string
}

export async function verifyIdentityWithAI(identity: DigitalIdentity): Promise<VerificationResult> {
  try {
    debugLogger.info("AI Verification", "Starting AI verification", {
      identityId: identity.id,
      identityType: identity.type,
      hasDocument: !!identity.documentName,
    })

    console.log("[v0] Starting AI verification for identity:", identity.id)

    const prompt = `You are an expert identity verification AI. Analyze the following digital identity data and provide a detailed verification report.

Identity Type: ${identity.type}
Name: ${identity.name}
ID Number: ${identity.idNumber}
Additional Info: ${identity.additionalInfo || "N/A"}
Field 1: ${identity.field1 || "N/A"}
Field 2: ${identity.field2 || "N/A"}
Document: ${identity.documentName || "N/A"}

Please analyze and check for:
1. Name consistency (Arabic/English format validation)
2. Document format validity based on identity type
3. Data completeness (all required fields present)
4. Potential duplication or fraud indicators
5. Compliance with identity type requirements

Respond in JSON format with:
{
  "verified": boolean,
  "score": number (0-100),
  "issues": [{"field": string, "severity": "error"|"warning"|"info", "message": string}],
  "suggestions": [string],
  "message": string
}`

    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      prompt: prompt,
      temperature: 0.3,
    })

    console.log("[v0] AI verification response received")

    const result = JSON.parse(text)

    debugLogger.info("AI Verification", "AI verification completed", {
      verified: result.verified,
      score: result.score,
      issuesCount: result.issues?.length || 0,
      suggestionsCount: result.suggestions?.length || 0,
    })

    return {
      success: true,
      verified: result.verified,
      score: result.score,
      issues: result.issues || [],
      suggestions: result.suggestions || [],
      message: result.message || "Verification completed",
    }
  } catch (error) {
    console.error("[v0] AI verification error:", error)

    debugLogger.error("AI Verification", "AI verification failed, using basic verification", {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    })

    return performBasicVerification(identity)
  }
}

function performBasicVerification(identity: DigitalIdentity): VerificationResult {
  const issues: VerificationIssue[] = []
  let score = 100

  // Check name
  if (!identity.name || identity.name.length < 3) {
    issues.push({
      field: "name",
      severity: "error",
      message: "Name is too short or missing",
    })
    score -= 30
  }

  // Check ID number
  if (!identity.idNumber || identity.idNumber.length < 5) {
    issues.push({
      field: "idNumber",
      severity: "error",
      message: "ID number is invalid or missing",
    })
    score -= 30
  }

  // Check document
  if (!identity.documentName) {
    issues.push({
      field: "document",
      severity: "warning",
      message: "No document uploaded",
    })
    score -= 20
  }

  // Check completeness
  if (!identity.additionalInfo) {
    issues.push({
      field: "additionalInfo",
      severity: "info",
      message: "Additional information would improve verification",
    })
    score -= 10
  }

  const verified = score >= 70 && issues.filter((i) => i.severity === "error").length === 0

  return {
    success: true,
    verified,
    score: Math.max(0, score),
    issues,
    suggestions: verified
      ? ["Identity appears valid"]
      : ["Please address the errors listed above", "Ensure all required fields are complete"],
    message: verified ? "Basic verification passed" : "Issues found - please review",
  }
}
