"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect, useRef } from "react"
import { getCurrentUser, logout, type User } from "@/lib/auth"
import { useToast } from "@/components/ui/use-toast"
import { useLanguage } from "@/components/language-provider"
import { loadStoredIdentity, hasStoredIdentity } from "@/lib/identity-storage"

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  refreshUser: () => void
  handleLogout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()
  const { t } = useLanguage()
  const sessionCheckRef = useRef<NodeJS.Timeout | null>(null)

  const refreshUser = () => {
    try {
      console.log("[v0] Refreshing user data from storage")
      const currentUser = getCurrentUser()
      console.log("[v0] User data loaded:", currentUser ? "User found" : "No user")
      setUser(currentUser)
    } catch (error) {
      console.error("[v0] Error refreshing user:", error)
      setUser(null)
    }
  }

  const handleLogout = () => {
    console.log("[v0] Logging out user")
    logout()
    setUser(null)
    toast({
      title: t("auth.logoutSuccess"),
      description: t("auth.logoutMessage"),
    })
  }

  useEffect(() => {
    console.log("[v0] AuthProvider initializing")
    try {
      refreshUser()

      const currentUser = getCurrentUser()
      if (currentUser && hasStoredIdentity(currentUser.id)) {
        const storedIdentity = loadStoredIdentity(currentUser.id)
        if (storedIdentity) {
          console.log("[v0] Loaded stored identity data:", {
            name: storedIdentity.name,
            hasDocument: !!storedIdentity.documentImage,
            lastUpdated: storedIdentity.lastUpdated,
          })
        }
      }
    } catch (error) {
      console.error("[v0] Error during initial user load:", error)
    } finally {
      setIsLoading(false)
    }

    sessionCheckRef.current = setInterval(() => {
      try {
        const currentUser = getCurrentUser()
        const hasUser = !!currentUser
        const hadUser = !!user

        if (!hasUser && hadUser) {
          console.log("[v0] Session expired, logging out")
          setUser(null)
          toast({
            title: t("auth.sessionExpired"),
            description: t("auth.sessionExpiredMessage"),
            variant: "destructive",
          })
        } else if (hasUser && !hadUser) {
          console.log("[v0] User session restored")
          setUser(currentUser)
        }
      } catch (error) {
        console.error("[v0] Error checking session:", error)
      }
    }, 60000)

    return () => {
      if (sessionCheckRef.current) {
        clearInterval(sessionCheckRef.current)
      }
    }
  }, [toast, t])

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        try {
          console.log("[v0] App became visible, refreshing session")
          const currentUser = getCurrentUser()
          if (currentUser) {
            setUser(currentUser)
          } else {
            const hadUser = !!user
            if (hadUser) {
              console.log("[v0] Session expired while app was in background")
              setUser(null)
              toast({
                title: t("auth.sessionExpired"),
                description: t("auth.sessionExpiredMessage"),
                variant: "destructive",
              })
            }
          }
        } catch (error) {
          console.error("[v0] Error handling visibility change:", error)
        }
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange)
  }, [toast, t])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        refreshUser,
        handleLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}
