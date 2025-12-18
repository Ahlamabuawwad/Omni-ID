"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/components/language-provider"
import { useAuth } from "@/components/auth-provider"
import { useToast } from "@/components/ui/use-toast"
import { authenticatePiUser, isPiSDKAvailable, initializePiSDK } from "@/lib/pi-sdk"
import { Loader2 } from "lucide-react"

interface PiLoginButtonProps {
  variant?: "full" | "compact"
}

export function PiLoginButton({ variant = "full" }: PiLoginButtonProps) {
  const [isLoading, setIsLoading] = useState(false)
  const { t } = useLanguage()
  const { refreshUser } = useAuth()
  const { toast } = useToast()

  const handlePiLogin = async () => {
    setIsLoading(true)
    console.log("[v0] Pi Login button clicked")

    try {
      // Check if Pi SDK is available
      if (!isPiSDKAvailable()) {
        toast({
          title: t("auth.piNotAvailable"),
          description: t("auth.piNotAvailableMessage"),
          variant: "destructive",
        })
        setIsLoading(false)
        return
      }

      // Initialize Pi SDK
      const initialized = await initializePiSDK()
      if (!initialized) {
        toast({
          title: t("auth.piInitError"),
          description: t("auth.piInitErrorMessage"),
          variant: "destructive",
        })
        setIsLoading(false)
        return
      }

      console.log("[v0] Starting Pi authentication...")
      const piUser = await authenticatePiUser(["username", "payments", "wallet_address"])
      console.log("[v0] Pi authentication successful:", piUser)

      // Send to backend for verification and user creation/update
      const response = await fetch("/api/pi-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: piUser.uid,
          username: piUser.username,
          walletAddress: piUser.walletAddress,
          accessToken: piUser.accessToken,
        }),
      })

      const result = await response.json()
      console.log("[v0] Backend verification response:", result)

      if (result.success) {
        // Store session
        const sessionData = {
          userId: result.user.id,
          lastActivity: Date.now(),
          persistent: true,
          token: result.sessionToken,
        }

        localStorage.setItem("omni_session", JSON.stringify(sessionData))
        localStorage.setItem("omni_stay_logged_in", "true")

        // Refresh user context
        refreshUser()

        toast({
          title: t("auth.piLoginSuccess"),
          description: t("auth.piWelcome", { username: piUser.username }),
        })
      } else {
        throw new Error(result.message || "Pi authentication failed")
      }
    } catch (error) {
      console.error("[v0] Pi login error:", error)
      toast({
        title: t("auth.piLoginError"),
        description: error instanceof Error ? error.message : t("auth.somethingWrong"),
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (variant === "compact") {
    return (
      <Button
        onClick={handlePiLogin}
        disabled={isLoading}
        size="sm"
        className="bg-gradient-to-r from-[#7A4DFE] to-[#5CFFEE] hover:opacity-90 text-white font-semibold"
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" />
            </svg>
            {t("auth.login")}
          </>
        )}
      </Button>
    )
  }

  // Full variant for auth screen
  return (
    <Button
      onClick={handlePiLogin}
      disabled={isLoading}
      className="w-full bg-gradient-to-r from-[#7A4DFE] to-[#5CFFEE] hover:opacity-90 text-white font-semibold"
    >
      {isLoading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          {t("auth.connecting")}
        </>
      ) : (
        <>
          <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" />
          </svg>
          {t("auth.loginWithPi")}
        </>
      )}
    </Button>
  )
}
