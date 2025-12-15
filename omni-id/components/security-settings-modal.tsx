"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/components/language-provider"
import { getStayLoggedInPreference, updateStayLoggedInPreference } from "@/lib/auth"
import { useToast } from "@/components/ui/use-toast"
import { Shield, Lock, Eye, Smartphone } from "lucide-react"
import { Card } from "@/components/ui/card"

interface SecuritySettingsModalProps {
  isOpen: boolean
  onClose: () => void
}

export function SecuritySettingsModal({ isOpen, onClose }: SecuritySettingsModalProps) {
  const { language } = useLanguage()
  const { toast } = useToast()
  const [stayLoggedIn, setStayLoggedIn] = useState(false)
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false)
  const [biometricEnabled, setBiometricEnabled] = useState(false)

  useEffect(() => {
    setStayLoggedIn(getStayLoggedInPreference())
  }, [])

  const handleStayLoggedInToggle = () => {
    const newValue = !stayLoggedIn
    setStayLoggedIn(newValue)
    updateStayLoggedInPreference(newValue)
    toast({
      title: language === "ar" ? "تم التحديث" : "Updated",
      description: newValue
        ? language === "ar"
          ? "سيتم الحفاظ على جلستك"
          : "Your session will persist"
        : language === "ar"
          ? "سيتم تسجيل الخروج تلقائياً"
          : "Auto-logout enabled",
    })
  }

  const handleTwoFactorToggle = () => {
    setTwoFactorEnabled(!twoFactorEnabled)
    toast({
      title: language === "ar" ? "تم التحديث" : "Updated",
      description: !twoFactorEnabled
        ? language === "ar"
          ? "تم تفعيل المصادقة الثنائية"
          : "Two-factor authentication enabled"
        : language === "ar"
          ? "تم تعطيل المصادقة الثنائية"
          : "Two-factor authentication disabled",
    })
  }

  const handleBiometricToggle = () => {
    setBiometricEnabled(!biometricEnabled)
    toast({
      title: language === "ar" ? "تم التحديث" : "Updated",
      description: !biometricEnabled
        ? language === "ar"
          ? "تم تفعيل المصادقة البيومترية"
          : "Biometric authentication enabled"
        : language === "ar"
          ? "تم تعطيل المصادقة البيومترية"
          : "Biometric authentication disabled",
    })
  }

  const securityOptions = [
    {
      icon: Shield,
      title: language === "ar" ? "البقاء متصلاً" : "Stay Logged In",
      description:
        language === "ar"
          ? "الحفاظ على جلستك نشطة حتى تسجل الخروج يدوياً"
          : "Keep your session active until you manually log out",
      enabled: stayLoggedIn,
      onToggle: handleStayLoggedInToggle,
      color: "text-primary",
    },
    {
      icon: Lock,
      title: language === "ar" ? "المصادقة الثنائية" : "Two-Factor Authentication",
      description: language === "ar" ? "طبقة أمان إضافية لحماية حسابك" : "Extra security layer to protect your account",
      enabled: twoFactorEnabled,
      onToggle: handleTwoFactorToggle,
      color: "text-secondary",
    },
    {
      icon: Smartphone,
      title: language === "ar" ? "المصادقة البيومترية" : "Biometric Authentication",
      description: language === "ar" ? "استخدم بصمة الإصبع أو التعرف على الوجه" : "Use fingerprint or face recognition",
      enabled: biometricEnabled,
      onToggle: handleBiometricToggle,
      color: "text-accent",
    },
  ]

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary" />
            {language === "ar" ? "إعدادات الأمان" : "Security Settings"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 py-4">
          {securityOptions.map((option, index) => {
            const Icon = option.icon
            return (
              <Card key={index} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1">
                    <div className={`h-10 w-10 rounded-lg bg-muted flex items-center justify-center ${option.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold mb-1">{option.title}</h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">{option.description}</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={option.onToggle}
                    className={
                      option.enabled ? "bg-primary text-white hover:bg-primary/90 border-primary" : "hover:bg-muted"
                    }
                  >
                    {option.enabled ? (language === "ar" ? "مفعّل" : "On") : language === "ar" ? "معطّل" : "Off"}
                  </Button>
                </div>
              </Card>
            )
          })}

          <Card className="p-4 bg-muted/50">
            <div className="flex items-start gap-3">
              <Eye className="h-5 w-5 text-chart-4 mt-0.5" />
              <div>
                <h4 className="font-semibold mb-1">{language === "ar" ? "سجل الأمان" : "Security Log"}</h4>
                <p className="text-xs text-muted-foreground mb-2">
                  {language === "ar" ? "آخر تسجيل دخول: اليوم في 10:30 صباحاً" : "Last login: Today at 10:30 AM"}
                </p>
                <Button size="sm" variant="outline" className="text-xs bg-transparent">
                  {language === "ar" ? "عرض السجل الكامل" : "View Full Log"}
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <Button onClick={onClose} className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90">
          {language === "ar" ? "إغلاق" : "Close"}
        </Button>
      </DialogContent>
    </Dialog>
  )
}
