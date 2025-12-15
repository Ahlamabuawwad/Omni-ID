"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Loader2, Coins } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { useAuth } from "@/components/auth-provider"
import { useToast } from "@/hooks/use-toast"
import { initializePiSDK, createPiPayment, isPiSDKAvailable } from "@/lib/pi-sdk"

interface PayWithPiButtonProps {
  amount: number
  memo: string
  metadata?: Record<string, any>
  onSuccess?: (paymentId: string, txid: string) => void
  onError?: (error: string) => void
  onCancel?: () => void
  disabled?: boolean
  className?: string
}

export function PayWithPiButton({
  amount,
  memo,
  metadata = {},
  onSuccess,
  onError,
  onCancel,
  disabled = false,
  className = "",
}: PayWithPiButtonProps) {
  const { language } = useLanguage()
  const { user } = useAuth()
  const { toast } = useToast()

  const [isInitialized, setIsInitialized] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

  // Initialize Pi SDK on mount
  useEffect(() => {
    const init = async () => {
      const initialized = await initializePiSDK()
      setIsInitialized(initialized)

      if (!initialized) {
        console.log("[v0] Pi SDK not available - using fallback mode")
      }
    }

    init()
  }, [])

  const handlePayment = async () => {
    if (!user) {
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: language === "ar" ? "يرجى تسجيل الدخول أولاً" : "Please log in first",
        variant: "destructive",
      })
      return
    }

    if (!isPiSDKAvailable()) {
      toast({
        title: language === "ar" ? "غير متاح" : "Not Available",
        description:
          language === "ar" ? "يرجى فتح التطبيق في متصفح Pi" : "Please open this app in Pi Browser to make payments",
        variant: "destructive",
      })
      onError?.("Pi SDK not available")
      return
    }

    setIsProcessing(true)

    const transactionId = `tx_${Date.now()}_${Math.random().toString(36).substring(7)}`

    const paymentMetadata = {
      userId: user.id,
      transactionId,
      ...metadata,
    }

    toast({
      title: language === "ar" ? "جاري المعالجة" : "Processing",
      description: language === "ar" ? "جاري إنشاء الدفع..." : "Creating payment...",
    })

    await createPiPayment(
      amount,
      memo,
      paymentMetadata,
      (paymentId, txid) => {
        console.log("[v0] Payment successful:", { paymentId, txid })
        setIsProcessing(false)

        toast({
          title: language === "ar" ? "تم بنجاح" : "Success",
          description: language === "ar" ? "تم الدفع بنجاح" : "Payment completed successfully",
        })

        onSuccess?.(paymentId, txid)
      },
      (error) => {
        console.error("[v0] Payment error:", error)
        setIsProcessing(false)

        toast({
          title: language === "ar" ? "خطأ" : "Error",
          description: error,
          variant: "destructive",
        })

        onError?.(error)
      },
      () => {
        console.log("[v0] Payment cancelled")
        setIsProcessing(false)

        toast({
          title: language === "ar" ? "تم الإلغاء" : "Cancelled",
          description: language === "ar" ? "تم إلغاء الدفع" : "Payment was cancelled",
        })

        onCancel?.()
      },
    )
  }

  return (
    <Button
      onClick={handlePayment}
      disabled={disabled || isProcessing || !isInitialized}
      className={`bg-gradient-to-r from-accent to-accent/80 hover:from-accent/90 hover:to-accent/70 text-white font-semibold shadow-lg hover:shadow-xl transition-all ${className}`}
    >
      {isProcessing ? (
        <>
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          {language === "ar" ? "جاري المعالجة..." : "Processing..."}
        </>
      ) : (
        <>
          <Coins className="h-4 w-4 mr-2" />
          {language === "ar" ? "الدفع بواسطة Pi" : "Pay with Pi"}
        </>
      )}
    </Button>
  )
}
