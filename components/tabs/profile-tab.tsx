"use client"

import { useState, useCallback, useEffect } from "react"
import { Settings, Lock, LogOut, Shield, Users, Edit, AlertCircle, Eye, EyeOff } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/components/language-provider"
import { PrivacyTermsModal } from "@/components/privacy-terms-modal"
import { EditProfileModal } from "@/components/edit-profile-modal"
import { SecuritySettingsModal } from "@/components/security-settings-modal"
import { SettingsModal } from "@/components/settings-modal"
import { useAuth } from "@/components/auth-provider"
import { useToast } from "@/components/ui/use-toast"
import { getIdentityVisibility, toggleIdentityVisibility } from "@/lib/auth"

export function ProfileTab() {
  const { language, t } = useLanguage()
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false)
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false)
  const [isSecurityOpen, setIsSecurityOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [identityVisible, setIdentityVisible] = useState(true)
  const [hideIdentity, setHideIdentity] = useState(false)
  const { user, isLoading, handleLogout } = useAuth()
  const { toast } = useToast()

  useEffect(() => {
    if (user?.id) {
      const visibility = getIdentityVisibility(user.id)
      setIdentityVisible(visibility)
    }
    const storedHide = localStorage.getItem("hideIdentity")
    if (storedHide === "true") {
      setHideIdentity(true)
    }
  }, [user?.id])

  const handleNavigateToIdentities = useCallback(() => {
    try {
      console.log("[v0] Navigating to identities from profile")
      const event = new CustomEvent("navigate-to-identities")
      window.dispatchEvent(event)
    } catch (error) {
      console.error("[v0] Error navigating to identities:", error)
      toast({
        title: "Error",
        description: "Failed to navigate to identities",
        variant: "destructive",
      })
    }
  }, [toast])

  const openEditProfile = useCallback(() => {
    console.log("[v0] Opening edit profile modal")
    setIsEditProfileOpen(true)
  }, [])

  const openSecuritySettings = useCallback(() => {
    console.log("[v0] Opening security settings modal")
    setIsSecurityOpen(true)
  }, [])

  const openSettings = useCallback(() => {
    console.log("[v0] Opening settings modal")
    setIsSettingsOpen(true)
  }, [])

  const openPrivacyTerms = useCallback(() => {
    console.log("[v0] Opening privacy terms modal")
    setIsPrivacyModalOpen(true)
  }, [])

  const handleToggleVisibility = useCallback(() => {
    if (!user?.id) return

    try {
      const result = toggleIdentityVisibility(user.id)

      if (result.success) {
        setIdentityVisible(result.visible ?? true)
        toast({
          title: language === "ar" ? "تم التحديث" : "Updated",
          description:
            language === "ar"
              ? result.visible
                ? "هويتك الرقمية مرئية الآن"
                : "هويتك الرقمية مخفية الآن"
              : result.visible
                ? "Your digital identity is now visible"
                : "Your digital identity is now hidden",
        })
      }
    } catch (error) {
      console.error("[v0] Error toggling identity visibility:", error)
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: language === "ar" ? "فشل تحديث حالة الرؤية" : "Failed to update visibility status",
        variant: "destructive",
      })
    }
  }, [user?.id, language, toast])

  const toggleHideIdentity = useCallback(() => {
    const newHideState = !hideIdentity
    setHideIdentity(newHideState)
    localStorage.setItem("hideIdentity", String(newHideState))

    toast({
      title: language === "ar" ? "تم التحديث" : "Updated",
      description:
        language === "ar"
          ? newHideState
            ? "تم إخفاء البيانات الحساسة"
            : "تم إظهار البيانات الحساسة"
          : newHideState
            ? "Sensitive data hidden"
            : "Sensitive data displayed",
    })
  }, [hideIdentity, language, toast])

  const maskData = useCallback(
    (data: string, type: "email" | "phone" | "id" = "id") => {
      if (!hideIdentity) return data

      if (type === "email") {
        const [username, domain] = data.split("@")
        return `${"•".repeat(Math.min(username.length, 8))}@${"•".repeat(Math.min(domain?.length || 4, 4))}`
      } else if (type === "phone") {
        return `+${"•".repeat(3)} ${"•".repeat(3)} ${"•".repeat(3)} ${"•".repeat(3)}`
      } else {
        return "•".repeat(Math.min(data.length, 12))
      }
    },
    [hideIdentity],
  )

  const profileActions = [
    {
      icon: Edit,
      label: language === "ar" ? "تعديل الملف الشخصي" : "Edit Profile",
      description: language === "ar" ? "تحديث معلوماتك الشخصية" : "Update your personal information",
      color: "text-primary",
      bgColor: "bg-primary/10",
      onClick: openEditProfile,
    },
    {
      icon: Lock,
      label: language === "ar" ? "إعدادات الأمان" : "Security Settings",
      description: language === "ar" ? "إدارة أمان حسابك" : "Manage your account security",
      color: "text-accent",
      bgColor: "bg-accent/10",
      onClick: openSecuritySettings,
    },
    {
      icon: Users,
      label: language === "ar" ? "الهوية الرقمية" : "Digital Identity",
      description: language === "ar" ? "إدارة هوياتك الرقمية" : "Manage your digital identities",
      color: "text-secondary",
      bgColor: "bg-secondary/10",
      onClick: handleNavigateToIdentities,
    },
    {
      icon: Settings,
      label: language === "ar" ? "الإعدادات" : "Settings",
      description: language === "ar" ? "تخصيص تفضيلات التطبيق" : "Customize app preferences",
      color: "text-chart-4",
      bgColor: "bg-chart-4/10",
      onClick: openSettings,
    },
    {
      icon: Shield,
      label: language === "ar" ? "الخصوصية والشروط" : "Privacy & Terms",
      description: language === "ar" ? "اطلع على سياسة الخصوصية" : "View privacy policy",
      color: "text-chart-5",
      bgColor: "bg-chart-5/10",
      onClick: openPrivacyTerms,
    },
  ]

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card className="p-8 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
            <p className="text-muted-foreground">
              {language === "ar" ? "جاري تحميل الملف الشخصي..." : "Loading profile..."}
            </p>
          </div>
        </Card>
      </div>
    )
  }

  if (!user) {
    console.log("[v0] No user data in ProfileTab after loading")
    return (
      <div className="space-y-6">
        <Card className="p-8 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertCircle className="h-8 w-8 text-destructive" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">{language === "ar" ? "لم يتم تسجيل الدخول" : "Not Logged In"}</h3>
              <p className="text-sm text-muted-foreground">
                {language === "ar"
                  ? "يرجى تسجيل الدخول مرة أخرى للوصول إلى ملفك الشخصي"
                  : "Please log in again to access your profile"}
              </p>
            </div>
            <Button
              onClick={() => {
                console.log("[v0] Redirecting to login from profile")
                window.location.reload()
              }}
              className="gap-2"
            >
              {language === "ar" ? "تسجيل الدخول" : "Log In"}
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("profile.title")}</h1>

      <Card className="p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="relative h-20 w-20 rounded-xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <span className="text-3xl font-bold text-white">{user?.name?.charAt(0)?.toUpperCase() || "U"}</span>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-xl font-bold">{user?.name || "User"}</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleHideIdentity}
                className="h-8 w-8 p-0"
                title={
                  language === "ar"
                    ? hideIdentity
                      ? "إظهار البيانات"
                      : "إخفاء البيانات"
                    : hideIdentity
                      ? "Show Data"
                      : "Hide Data"
                }
              >
                {hideIdentity ? (
                  <EyeOff className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <Eye className="h-4 w-4 text-secondary" />
                )}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground mb-1">{maskData(user?.email || "user@example.com", "email")}</p>
            <p className="text-xs text-muted-foreground font-mono">{maskData(user?.piId || "PI-XXXXXXXX", "id")}</p>
            {user?.phone && (
              <p className="text-xs text-muted-foreground mt-1">
                {language === "ar" ? "الهاتف: " : "Phone: "}
                {maskData(user.phone, "phone")}
              </p>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              {language === "ar" ? "حالة البيانات: " : "Data Status: "}
              <span className={hideIdentity ? "text-muted-foreground" : "text-secondary"}>
                {language === "ar" ? (hideIdentity ? "مخفية" : "مرئية") : hideIdentity ? "Hidden" : "Visible"}
              </span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
          <div className="text-center">
            <div className="text-lg font-bold text-primary">3</div>
            <div className="text-xs text-muted-foreground">{language === "ar" ? "الهويات" : "Identities"}</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-secondary">1.2K π</div>
            <div className="text-xs text-muted-foreground">{language === "ar" ? "الرصيد" : "Balance"}</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-accent">42</div>
            <div className="text-xs text-muted-foreground">{language === "ar" ? "الشهادات" : "Credentials"}</div>
          </div>
        </div>
      </Card>

      <div className="space-y-3">
        {profileActions.map((action, index) => {
          const Icon = action.icon
          return (
            <Card
              key={index}
              className="p-4 cursor-pointer hover:shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
              onClick={action.onClick}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`h-12 w-12 rounded-xl ${action.bgColor} flex items-center justify-center ${action.color}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">{action.label}</h3>
                  <p className="text-xs text-muted-foreground">{action.description}</p>
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <Button variant="destructive" className="w-full gap-2" onClick={handleLogout}>
        <LogOut className="h-4 w-4" />
        {t("auth.logout")}
      </Button>

      <PrivacyTermsModal isOpen={isPrivacyModalOpen} onClose={() => setIsPrivacyModalOpen(false)} />
      <EditProfileModal isOpen={isEditProfileOpen} onClose={() => setIsEditProfileOpen(false)} />
      <SecuritySettingsModal isOpen={isSecurityOpen} onClose={() => setIsSecurityOpen(false)} />
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  )
}
