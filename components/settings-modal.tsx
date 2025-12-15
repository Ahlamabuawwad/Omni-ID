"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Languages,
  Moon,
  Sun,
  Bell,
  HelpCircle,
  Mail,
  Phone,
  TestTube,
  Trash2,
  AlertTriangle,
  Bug,
  RefreshCw,
} from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useLanguage } from "@/components/language-provider"
import { useTheme } from "next-themes"
import { useToast } from "@/components/ui/use-toast"
import { getSandboxMode, setSandboxMode } from "@/lib/pi-sdk"
import { clearAllAppData, exportUserData } from "@/lib/recovery"
import { debugLogger } from "@/lib/debug-logger"
import { DebugConsole } from "@/components/debug-console"
import { reinitializeUserIdentity } from "@/lib/identity-reinitialization"
import { useAuth } from "@/components/auth-provider"
import { runIdentityStorageDiagnostics, generateDiagnosticReport } from "@/lib/identity-storage-diagnostics"

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { language, setLanguage, t } = useLanguage()
  const { theme, setTheme } = useTheme()
  const { toast } = useToast()
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [sandboxMode, setSandboxModeState] = useState(true)
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [developerMode, setDeveloperMode] = useState(false)
  const [showDebugConsole, setShowDebugConsole] = useState(false)
  const { user, refreshUser } = useAuth()
  const [isReinitializing, setIsReinitializing] = useState(false)
  const [isRunningDiagnostics, setIsRunningDiagnostics] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setSandboxModeState(getSandboxMode())
      setDeveloperMode(debugLogger.isEnabled())
    }
  }, [isOpen])

  const handleNotificationToggle = useCallback(() => {
    const newValue = !notificationsEnabled
    setNotificationsEnabled(newValue)
    toast({
      title: t("settings.notifications"),
      description: newValue
        ? language === "ar"
          ? "تم تفعيل الإشعارات"
          : "Notifications enabled"
        : language === "ar"
          ? "تم تعطيل الإشعارات"
          : "Notifications disabled",
    })
  }, [notificationsEnabled, toast, t, language])

  const handleSandboxToggle = useCallback(() => {
    const newValue = !sandboxMode
    setSandboxMode(newValue)
    setSandboxModeState(newValue)

    toast({
      title: language === "ar" ? "وضع Pi SDK" : "Pi SDK Mode",
      description: newValue
        ? language === "ar"
          ? "تم التبديل إلى وضع الاختبار (Sandbox)"
          : "Switched to Sandbox mode (Testing)"
        : language === "ar"
          ? "تم التبديل إلى الوضع الإنتاجي (Production)"
          : "Switched to Production mode",
      variant: newValue ? "default" : "destructive",
    })
  }, [sandboxMode, toast, language])

  const handleSupport = useCallback(() => {
    toast({
      title: language === "ar" ? "الدعم" : "Support",
      description: language === "ar" ? "تواصل معنا عبر البريد الإلكتروني" : "Contact us via email",
    })
  }, [toast, language])

  const handleClearCache = useCallback(() => {
    const data = exportUserData()
    if (data) {
      const blob = new Blob([data], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `omni-id-backup-${Date.now()}.json`
      a.click()
      URL.revokeObjectURL(url)
    }

    clearAllAppData()

    toast({
      title: language === "ar" ? "تم مسح البيانات" : "Data Cleared",
      description: language === "ar" ? "جاري إعادة تحميل التطبيق..." : "Reloading app...",
    })

    setTimeout(() => {
      window.location.reload()
    }, 1500)
  }, [toast, language])

  const handleDeveloperModeToggle = useCallback(() => {
    const newValue = !developerMode
    setDeveloperMode(newValue)
    debugLogger.setEnabled(newValue)

    toast({
      title: language === "ar" ? "وضع المطور" : "Developer Mode",
      description: newValue
        ? language === "ar"
          ? "تم تفعيل وضع المطور - سيتم تسجيل جميع العمليات"
          : "Developer mode enabled - all operations will be logged"
        : language === "ar"
          ? "تم تعطيل وضع المطور"
          : "Developer mode disabled",
      variant: newValue ? "default" : "secondary",
    })
  }, [developerMode, toast, language])

  const handleOpenDebugConsole = useCallback(() => {
    setShowDebugConsole(true)
  }, [])

  const handleReinitializeIdentity = useCallback(async () => {
    if (!user?.id) {
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: language === "ar" ? "لم يتم العثور على المستخدم" : "User not found",
        variant: "destructive",
      })
      return
    }

    setIsReinitializing(true)

    try {
      console.log("[v0] Starting identity reinitialization...")

      const result = await reinitializeUserIdentity(user.id)

      if (result.success) {
        toast({
          title: language === "ar" ? "تم بنجاح" : "Success",
          description:
            language === "ar"
              ? `تم إعادة تهيئة النظام بنجاح. تم استعادة ${result.restoredIdentities} هوية رقمية.`
              : `Identity system reinitialized successfully. Restored ${result.restoredIdentities} digital identities.`,
        })

        // Refresh user data to reflect any changes
        refreshUser()

        // Close modal and reload if needed
        setTimeout(() => {
          window.location.reload()
        }, 2000)
      } else {
        toast({
          title: language === "ar" ? "فشل" : "Failed",
          description: result.message,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Error during reinitialization:", error)
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description:
          language === "ar" ? "حدث خطأ أثناء إعادة تهيئة الهوية" : "An error occurred during identity reinitialization",
        variant: "destructive",
      })
    } finally {
      setIsReinitializing(false)
    }
  }, [user, toast, language, refreshUser])

  const handleRunDiagnostics = useCallback(async () => {
    if (!user?.id) {
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: language === "ar" ? "لم يتم العثور على المستخدم" : "User not found",
        variant: "destructive",
      })
      return
    }

    setIsRunningDiagnostics(true)

    try {
      console.log("[v0] Running identity storage diagnostics...")

      const results = await runIdentityStorageDiagnostics(user.id)
      const report = generateDiagnosticReport(results)

      console.log("[v0] Diagnostic Report:\n" + report)

      const passedTests = results.filter((r) => r.success).length
      const totalTests = results.length
      const allPassed = passedTests === totalTests

      toast({
        title: language === "ar" ? "تقرير التشخيص" : "Diagnostic Report",
        description: `${passedTests}/${totalTests} ${language === "ar" ? "اختبارات نجحت" : "tests passed"}. ${language === "ar" ? "تحقق من وحدة التحكم للحصول على التفاصيل." : "Check console for details."}`,
        variant: allPassed ? "default" : "destructive",
      })

      // Download report as file
      const blob = new Blob([report], { type: "text/plain" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `identity-storage-diagnostic-${Date.now()}.txt`
      a.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("[v0] Diagnostic error:", error)
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: language === "ar" ? "فشل تشغيل التشخيص" : "Failed to run diagnostics",
        variant: "destructive",
      })
    } finally {
      setIsRunningDiagnostics(false)
    }
  }, [user, toast, language])

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              {t("settings.title")}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {/* Language Setting */}
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-secondary/20 flex items-center justify-center">
                    <Languages className="h-5 w-5 text-secondary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{t("settings.language")}</h3>
                    <p className="text-xs text-muted-foreground">
                      {language === "ar" ? "اختر لغة التطبيق" : "Choose app language"}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setLanguage(language === "ar" ? "en" : "ar")}
                  className="hover:bg-secondary hover:text-white transition-all"
                >
                  {language === "ar" ? "English" : "العربية"}
                </Button>
              </div>
            </Card>

            {/* Theme Setting */}
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
                    {theme === "dark" ? (
                      <Moon className="h-5 w-5 text-primary" />
                    ) : (
                      <Sun className="h-5 w-5 text-accent" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold">{t("settings.theme")}</h3>
                    <p className="text-xs text-muted-foreground">
                      {language === "ar" ? "اختر مظهر التطبيق" : "Choose app theme"}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  className="hover:bg-primary hover:text-white transition-all"
                >
                  {theme === "dark" ? (language === "ar" ? "فاتح" : "Light") : language === "ar" ? "داكن" : "Dark"}
                </Button>
              </div>
            </Card>

            {/* Notifications Setting */}
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-chart-4/20 flex items-center justify-center">
                    <Bell className="h-5 w-5 text-chart-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{t("settings.notifications")}</h3>
                    <p className="text-xs text-muted-foreground">
                      {language === "ar" ? "إدارة الإشعارات" : "Manage notifications"}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNotificationToggle}
                  className={
                    notificationsEnabled
                      ? "bg-chart-4 text-white hover:bg-chart-4/90"
                      : "hover:bg-chart-4 hover:text-white"
                  }
                >
                  {notificationsEnabled ? (language === "ar" ? "مفعّل" : "On") : language === "ar" ? "معطّل" : "Off"}
                </Button>
              </div>
            </Card>

            {/* Developer Mode Section */}
            <Card className="p-4 border-2 border-chart-5/30 bg-chart-5/5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-chart-5/20 flex items-center justify-center">
                      <Bug className="h-5 w-5 text-chart-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{language === "ar" ? "وضع المطور" : "Developer Mode"}</h3>
                      <p className="text-xs text-muted-foreground">
                        {language === "ar" ? "تسجيل مفصل للعمليات" : "Detailed operation logging"}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDeveloperModeToggle}
                    className={
                      developerMode ? "bg-chart-5 text-white hover:bg-chart-5/90" : "hover:bg-chart-5 hover:text-white"
                    }
                  >
                    {developerMode ? (language === "ar" ? "مفعّل" : "On") : language === "ar" ? "معطّل" : "Off"}
                  </Button>
                </div>

                {developerMode && (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleOpenDebugConsole}
                      className="w-full gap-2 bg-transparent"
                    >
                      <Bug className="h-4 w-4" />
                      {language === "ar" ? "فتح وحدة التصحيح" : "Open Debug Console"}
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleRunDiagnostics}
                      disabled={isRunningDiagnostics}
                      className="w-full gap-2 bg-transparent hover:bg-chart-5 hover:text-white transition-all"
                    >
                      <TestTube className={`h-4 w-4 ${isRunningDiagnostics ? "animate-spin" : ""}`} />
                      {isRunningDiagnostics
                        ? language === "ar"
                          ? "جاري التشخيص..."
                          : "Running diagnostics..."
                        : language === "ar"
                          ? "اختبار قاعدة البيانات"
                          : "Test Database"}
                    </Button>
                  </>
                )}

                <p className="text-xs text-muted-foreground">
                  {language === "ar"
                    ? "يسجل هذا الوضع جميع عمليات التحقق والحفظ بالتفصيل لمساعدة المطورين في تصحيح الأخطاء"
                    : "This mode logs all verification and save operations in detail to help developers debug issues"}
                </p>
              </div>
            </Card>

            {/* Pi SDK Sandbox Mode Toggle */}
            <Card className="p-4 border-2 border-accent/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-accent/20 flex items-center justify-center">
                    <TestTube className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{language === "ar" ? "وضع Pi SDK" : "Pi SDK Mode"}</h3>
                    <p className="text-xs text-muted-foreground">
                      {sandboxMode
                        ? language === "ar"
                          ? "وضع الاختبار (Sandbox)"
                          : "Testing mode (Sandbox)"
                        : language === "ar"
                          ? "الوضع الإنتاجي (Production)"
                          : "Production mode"}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSandboxToggle}
                  className={
                    sandboxMode
                      ? "bg-accent text-white hover:bg-accent/90"
                      : "bg-destructive text-white hover:bg-destructive/90"
                  }
                >
                  {sandboxMode ? (language === "ar" ? "اختبار" : "Test") : language === "ar" ? "إنتاج" : "Prod"}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2 pr-13">
                {sandboxMode
                  ? language === "ar"
                    ? "⚠️ وضع الاختبار مفعّل - للتطوير فقط"
                    : "⚠️ Sandbox mode enabled - for development only"
                  : language === "ar"
                    ? "✅ الوضع الإنتاجي مفعّل - معاملات حقيقية"
                    : "✅ Production mode enabled - real transactions"}
              </p>
            </Card>

            {/* Clear Cache Section */}
            <Card className="p-4 border-2 border-destructive/30 bg-destructive/5">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-destructive/20 flex items-center justify-center flex-shrink-0">
                    <Trash2 className="h-5 w-5 text-destructive" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-destructive">
                      {language === "ar" ? "مسح ذاكرة التخزين المؤقت" : "Clear Cache & Reload"}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {language === "ar"
                        ? "إذا كنت تواجه مشاكل في التطبيق (صفحة فارغة، أخطاء)، يمكنك مسح جميع البيانات المخزنة وإعادة تحميل التطبيق"
                        : "If you're experiencing issues (blank page, errors), clear all cached data and reload the app"}
                    </p>
                    <div className="flex items-center gap-2 mt-2 text-xs text-destructive">
                      <AlertTriangle className="h-3 w-3" />
                      <span>
                        {language === "ar" ? "سيتم حفظ نسخة احتياطية تلقائياً" : "Backup will be saved automatically"}
                      </span>
                    </div>
                  </div>
                </div>

                {!showClearConfirm ? (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setShowClearConfirm(true)}
                    className="w-full gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    {language === "ar" ? "مسح البيانات وإعادة التحميل" : "Clear Data & Reload"}
                  </Button>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-center text-destructive">
                      {language === "ar" ? "هل أنت متأكد؟" : "Are you sure?"}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <Button variant="outline" size="sm" onClick={() => setShowClearConfirm(false)}>
                        {language === "ar" ? "إلغاء" : "Cancel"}
                      </Button>
                      <Button variant="destructive" size="sm" onClick={handleClearCache}>
                        {language === "ar" ? "نعم، امسح" : "Yes, Clear"}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Identity Reinitialization Section */}
            <Card className="p-4 border-2 border-chart-5/30 bg-chart-5/5">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-chart-5/20 flex items-center justify-center flex-shrink-0">
                    <RefreshCw className="h-5 w-5 text-chart-5" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-chart-5">
                      {language === "ar" ? "إعادة تهيئة الهوية الرقمية" : "Reinitialize Digital Identity"}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {language === "ar"
                        ? "إعادة تشغيل نظام الهوية الرقمية وحفظ البيانات بشكل آمن. يتم إنشاء نسخة احتياطية تلقائياً قبل إعادة التهيئة."
                        : "Restart the digital identity system and securely save data. A backup is automatically created before reinitialization."}
                    </p>
                    <div className="flex items-center gap-2 mt-2 text-xs text-chart-5">
                      <AlertTriangle className="h-3 w-3" />
                      <span>
                        {language === "ar" ? "سيتم الاحتفاظ بجميع بياناتك" : "All your data will be preserved"}
                      </span>
                    </div>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleReinitializeIdentity}
                  disabled={isReinitializing}
                  className="w-full gap-2 hover:bg-chart-5 hover:text-white transition-all bg-transparent"
                >
                  <RefreshCw className={`h-4 w-4 ${isReinitializing ? "animate-spin" : ""}`} />
                  {isReinitializing
                    ? language === "ar"
                      ? "جاري إعادة التهيئة..."
                      : "Reinitializing..."
                    : language === "ar"
                      ? "إعادة تهيئة النظام"
                      : "Reinitialize System"}
                </Button>
              </div>
            </Card>

            {/* Support & Help */}
            <Card className="p-4">
              <h3 className="font-semibold mb-3">{language === "ar" ? "الدعم والمساعدة" : "Support & Help"}</h3>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 hover:bg-chart-5/10 hover:text-chart-5 transition-all bg-transparent"
                  onClick={handleSupport}
                >
                  <HelpCircle className="h-4 w-4" />
                  {language === "ar" ? "مركز المساعدة" : "Help Center"}
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 hover:bg-chart-5/10 hover:text-chart-5 transition-all bg-transparent"
                  onClick={() => (window.location.href = "mailto:ahlamaboawwad1985@gmail.com")}
                >
                  <Mail className="h-4 w-4" />
                  {language === "ar" ? "البريد الإلكتروني" : "Email Support"}
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 hover:bg-chart-5/10 hover:text-chart-5 transition-all bg-transparent"
                  onClick={() => window.open("https://wa.me/+962799831937", "_blank")}
                >
                  <Phone className="h-4 w-4" />
                  {language === "ar" ? "واتساب" : "WhatsApp"}
                </Button>
              </div>
            </Card>
          </div>

          <Button onClick={onClose} className="w-full mt-4">
            {t("wallet.close")}
          </Button>
        </DialogContent>
      </Dialog>

      {/* Debug Console modal */}
      <DebugConsole isOpen={showDebugConsole} onClose={() => setShowDebugConsole(false)} />
    </>
  )
}
