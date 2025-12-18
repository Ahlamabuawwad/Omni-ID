"use client"

export interface AuthGuardResult {
  isAuthenticated: boolean
  requireLogin: () => void
}

let loginPromptCallback: (() => void) | null = null

export function setLoginPromptCallback(callback: () => void) {
  loginPromptCallback = callback
}

export function requireAuthentication(): boolean {
  if (loginPromptCallback) {
    loginPromptCallback()
    return false
  }
  return false
}
