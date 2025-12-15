"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { BottomNav } from "@/components/bottom-nav"
import { HomeTab } from "@/components/tabs/home-tab"
import { IdentitiesTab } from "@/components/tabs/identities-tab"
import { RoboticsTab } from "@/components/tabs/robotics-tab"
import { WalletTab } from "@/components/tabs/wallet-tab"
import { ProfileTab } from "@/components/tabs/profile-tab"
import { OmniBot } from "@/components/omni-bot"
import { WelcomePopup } from "@/components/welcome-popup"
import { AuthScreen } from "@/components/auth-screen"
import { useAuth } from "@/components/auth-provider"
import { ErrorBoundary } from "@/components/error-boundary"
import { Card } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { validateAndRecoverStorage } from "@/lib/recovery"
import { RecoveryScreen } from "@/components/recovery-screen"
import { enableAutoRecovery, markLoadingStart, markLoadingComplete } from "@/lib/safe-recovery"

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("home")
  const { isAuthenticated, isLoading } = useAuth()
  const [tabLoading, setTabLoading] = useState(false)
  const [recoveryReport, setRecoveryReport] = useState<any>(null)
  const [showRecovery, setShowRecovery] = useState(false)

  useEffect(() => {
    console.log("[v0] Enabling auto-recovery system")
    const cleanup = enableAutoRecovery()

    // Mark app as initialized
    window.__OMNI_APP_INITIALIZED__ = true

    return () => {
      cleanup()
      window.__OMNI_APP_INITIALIZED__ = false
    }
  }, [])

  useEffect(() => {
    console.log("[v0] Validating app storage")
    const report = validateAndRecoverStorage()
    if (report.hasIssues) {
      console.log("[v0] Storage issues detected, showing recovery screen")
      setRecoveryReport(report)
      setShowRecovery(true)
    }
  }, [])

  useEffect(() => {
    const handleNavigateToIdentities = () => {
      console.log("[v0] Navigating to identities tab")
      setActiveTab("identities")
    }

    window.addEventListener("navigate-to-identities", handleNavigateToIdentities)
    return () => window.removeEventListener("navigate-to-identities", handleNavigateToIdentities)
  }, [])

  useEffect(() => {
    if (isLoading) {
      markLoadingStart()
    } else {
      markLoadingComplete()
    }
  }, [isLoading])

  const handleTabChange = (tab: string) => {
    console.log("[v0] Changing tab to:", tab)
    setTabLoading(true)
    setActiveTab(tab)
    // Reset loading after a brief moment to show transition
    setTimeout(() => setTabLoading(false), 100)
  }

  if (showRecovery && recoveryReport) {
    return <RecoveryScreen report={recoveryReport} onRecovered={() => setShowRecovery(false)} />
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary via-primary/80 to-accent">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-white/20 animate-pulse mx-auto" />
          <p className="text-white font-medium">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <AuthScreen />
  }

  const TabLoadingFallback = () => (
    <div className="flex items-center justify-center min-h-[400px]">
      <Card className="p-8 text-center space-y-4">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <p className="text-sm text-muted-foreground">Loading...</p>
      </Card>
    </div>
  )

  const renderTabContent = () => {
    if (tabLoading) {
      return <TabLoadingFallback />
    }

    try {
      switch (activeTab) {
        case "home":
          return (
            <ErrorBoundary>
              <HomeTab onNavigate={handleTabChange} />
            </ErrorBoundary>
          )
        case "identities":
          return (
            <ErrorBoundary>
              <IdentitiesTab />
            </ErrorBoundary>
          )
        case "robotics":
          return (
            <ErrorBoundary>
              <RoboticsTab />
            </ErrorBoundary>
          )
        case "wallet":
          return (
            <ErrorBoundary>
              <WalletTab />
            </ErrorBoundary>
          )
        case "profile":
          return (
            <ErrorBoundary>
              <ProfileTab />
            </ErrorBoundary>
          )
        default:
          console.error("[v0] Unknown tab:", activeTab)
          return (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">Tab not found</p>
            </Card>
          )
      }
    } catch (error) {
      console.error("[v0] Error rendering tab:", error)
      return (
        <Card className="p-8 text-center space-y-4">
          <p className="text-destructive font-medium">Error loading tab</p>
          <p className="text-sm text-muted-foreground">Please try refreshing the page</p>
        </Card>
      )
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 pb-24 pt-4 max-w-md">{renderTabContent()}</main>

      <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
      <OmniBot />
      <WelcomePopup />
    </div>
  )
}
