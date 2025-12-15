"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  UserPlus,
  Bot,
  Zap,
  ArrowRight,
  Shield,
  CheckCircle2,
  Clock,
  AlertCircle,
  Users,
  Building2,
  Car,
  WalletIcon,
} from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { useState, useEffect } from "react"
import { useAuth } from "@/components/auth-provider"
import { getDashboardStats, getIdentityAnalytics } from "@/lib/dashboard"

export function HomeTab({ onNavigate }: { onNavigate?: (tab: string) => void }) {
  const { t, language } = useLanguage()
  const { user } = useAuth()
  const [stats, setStats] = useState<ReturnType<typeof getDashboardStats> | null>(null)
  const [analytics, setAnalytics] = useState<ReturnType<typeof getIdentityAnalytics> | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!user) return

    const loadDashboardData = () => {
      try {
        const dashboardStats = getDashboardStats(user.id)
        const identityAnalytics = getIdentityAnalytics(user.id)
        setStats(dashboardStats)
        setAnalytics(identityAnalytics)
      } catch (error) {
        console.error("[v0] Error loading dashboard data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadDashboardData()

    const interval = setInterval(loadDashboardData, 30000)
    return () => clearInterval(interval)
  }, [user])

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-primary via-secondary to-accent p-8 text-white">
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2 text-balance">
            {language === "ar" ? "مرحباً بك في Omni ID" : "Welcome to Omni ID"}
          </h1>
          <p className="text-sm opacity-90 mb-6 text-pretty">
            {language === "ar" ? "مركز الهوية الرقمية اللامركزية الخاص بك" : "Your decentralized digital identity hub."}
          </p>
        </div>
        <div className="absolute -right-10 -bottom-10 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
      </Card>

      {!isLoading && stats && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">
              {language === "ar" ? "إحصائيات الهوية الرقمية" : "Digital Identity Statistics"}
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate?.("identities")}
              className="text-primary hover:text-primary/80"
            >
              {language === "ar" ? "إدارة الهويات" : "Manage Identities"}
              <ArrowRight className={`h-4 w-4 ${language === "ar" ? "mr-2" : "ml-2"}`} />
            </Button>
          </div>

          {/* Identity Overview Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalIdentities}</p>
                  <p className="text-xs text-muted-foreground">
                    {language === "ar" ? "إجمالي الهويات" : "Total Identities"}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-4 bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.verifiedIdentities}</p>
                  <p className="text-xs text-muted-foreground">{language === "ar" ? "موثقة" : "Verified"}</p>
                </div>
              </div>
            </Card>

            <Card className="p-4 bg-gradient-to-br from-yellow-500/10 to-yellow-500/5 border-yellow-500/20">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-yellow-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.pendingIdentities}</p>
                  <p className="text-xs text-muted-foreground">{language === "ar" ? "قيد المراجعة" : "Pending"}</p>
                </div>
              </div>
            </Card>

            <Card className="p-4 bg-gradient-to-br from-red-500/10 to-red-500/5 border-red-500/20">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                  <AlertCircle className="h-5 w-5 text-red-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.underReviewIdentities}</p>
                  <p className="text-xs text-muted-foreground">{language === "ar" ? "تحت المراجعة" : "Under Review"}</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Identity Categories Breakdown */}
          {analytics && analytics.categoryDistribution.length > 0 && (
            <Card className="p-6">
              <h3 className="font-bold text-lg mb-4">{language === "ar" ? "فئات الهوية" : "Identity Categories"}</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {stats.personalIdentities > 0 && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/5">
                    <Users className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-semibold">{stats.personalIdentities}</p>
                      <p className="text-xs text-muted-foreground">{language === "ar" ? "شخصية" : "Personal"}</p>
                    </div>
                  </div>
                )}
                {stats.vehicleIdentities > 0 && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/5">
                    <Car className="h-5 w-5 text-secondary" />
                    <div>
                      <p className="font-semibold">{stats.vehicleIdentities}</p>
                      <p className="text-xs text-muted-foreground">{language === "ar" ? "مركبات" : "Vehicles"}</p>
                    </div>
                  </div>
                )}
                {stats.corporateIdentities > 0 && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-accent/5">
                    <Building2 className="h-5 w-5 text-accent" />
                    <div>
                      <p className="font-semibold">{stats.corporateIdentities}</p>
                      <p className="text-xs text-muted-foreground">{language === "ar" ? "شركات" : "Corporate"}</p>
                    </div>
                  </div>
                )}
                {stats.financialIdentities > 0 && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-yellow-500/5">
                    <WalletIcon className="h-5 w-5 text-yellow-500" />
                    <div>
                      <p className="font-semibold">{stats.financialIdentities}</p>
                      <p className="text-xs text-muted-foreground">{language === "ar" ? "مالية" : "Financial"}</p>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>
      )}

      <div className="grid gap-4">
        <Card
          className="p-6 cursor-pointer hover:shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98] bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20"
          onClick={() => onNavigate?.("identities")}
        >
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-white flex-shrink-0">
              <UserPlus className="h-7 w-7" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg mb-1">
                {language === "ar" ? "إنشاء / إدارة الهوية" : "Create / Manage Identity"}
              </h3>
              <p className="text-sm text-muted-foreground">
                {language === "ar"
                  ? "إنشاء وإدارة هوياتك الرقمية بشكل آمن"
                  : "Create and manage your digital identities securely"}
              </p>
            </div>
            <ArrowRight className="h-6 w-6 text-primary flex-shrink-0" />
          </div>
        </Card>

        <Card
          className="p-6 cursor-pointer hover:shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98] bg-gradient-to-br from-accent/5 to-accent/10 border-accent/20"
          onClick={() => onNavigate?.("robotics")}
        >
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center text-white flex-shrink-0">
              <Bot className="h-7 w-7" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg mb-1">
                {language === "ar" ? "ربط هوية الروبوت (Omni ID Robotics)" : "Link Robot Identity (Omni ID Robotics)"}
              </h3>
              <p className="text-sm text-muted-foreground">
                {language === "ar" ? "إدارة أسطول الروبوتات الخاص بك" : "Manage your robot fleet securely"}
              </p>
            </div>
            <ArrowRight className="h-6 w-6 text-accent flex-shrink-0" />
          </div>
        </Card>
      </div>

      <Card className="p-6 bg-gradient-to-br from-secondary/5 to-secondary/10 border-secondary/20">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-lg mb-1">{language === "ar" ? "الدفع السريع" : "Quick Pay"}</h3>
            <p className="text-sm text-muted-foreground">
              {language === "ar" ? "إرسال واستقبال Pi بسرعة" : "Send and receive Pi quickly"}
            </p>
          </div>
          <Zap className="h-8 w-8 text-accent" />
        </div>
        <Button
          className="w-full bg-gradient-to-r from-secondary to-accent text-white hover:opacity-90"
          onClick={() => onNavigate?.("wallet")}
        >
          {language === "ar" ? "افتح المحفظة" : "Open Wallet"}
        </Button>
      </Card>

      <Card className="p-4 bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 border-0">
        <div className="flex items-center justify-center gap-2">
          <div className="h-2 w-2 rounded-full bg-secondary animate-pulse" />
          <p className="text-sm font-medium">
            {language === "ar" ? "متصل بنظام Pi Network البيئي" : "Connected to Pi Network Ecosystem"}
          </p>
        </div>
      </Card>
    </div>
  )
}
