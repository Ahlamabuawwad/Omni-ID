"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/components/language-provider"
import { Shield } from "lucide-react"

export function WelcomePopup() {
  const [isOpen, setIsOpen] = useState(false)
  const { language } = useLanguage()

  useEffect(() => {
    // Check if user has seen the popup before
    const hasSeenPopup = localStorage.getItem("omniid-welcome-popup-seen")
    if (!hasSeenPopup) {
      setIsOpen(true)
    }
  }, [])

  const handleAccept = () => {
    localStorage.setItem("omniid-welcome-popup-seen", "true")
    setIsOpen(false)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-300">
      <Card className="w-full max-w-md p-6 bg-gradient-to-br from-background via-background to-primary/10 border-2 border-primary/20 shadow-2xl">
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
            <Shield className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            {language === "ar" ? "مرحباً بك في Omni ID" : "Welcome to Omni ID"}
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {language === "ar"
              ? "باستخدام Omni ID، فإنك توافق على سياسة الخصوصية وشروط الخدمة الخاصة بنا."
              : "By using Omni ID, you agree to our Privacy Policy and Terms of Service."}
          </p>
          <Button
            onClick={handleAccept}
            className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-white font-semibold shadow-lg"
          >
            {language === "ar" ? "موافق، فهمت" : "I Understand"}
          </Button>
        </div>
      </Card>
    </div>
  )
}
