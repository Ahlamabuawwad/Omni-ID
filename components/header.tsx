"use client"

import { Bell, Settings, Moon, Sun, Languages } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTheme } from "next-themes"
import { useLanguage } from "@/components/language-provider"
import { useAuth } from "@/components/auth-provider"
import { PiLoginButton } from "@/components/pi-login-button"
import Image from "next/image"

export function Header() {
  const { theme, setTheme } = useTheme()
  const { language, setLanguage, t } = useLanguage()
  const { isAuthenticated, user } = useAuth()

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 max-w-md">
        <div className="flex items-center gap-3">
          <div className="relative h-10 w-10">
            <Image src="/placeholder-logo.png" alt="Omni ID" fill className="object-contain" />
          </div>
          <div>
            <h1 className="font-bold text-lg bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Omni ID
            </h1>
            <p className="text-xs text-muted-foreground">{t("tagline")}</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {!isAuthenticated ? (
            <PiLoginButton variant="compact" />
          ) : (
            <>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setLanguage(language === "ar" ? "en" : "ar")}
                title={t("switchLanguage")}
              >
                <Languages className="h-5 w-5" />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                title={t("switchTheme")}
              >
                {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </Button>

              <Button variant="ghost" size="icon" title={t("notifications")}>
                <Bell className="h-5 w-5" />
              </Button>

              <Button variant="ghost" size="icon" title={t("settings")}>
                <Settings className="h-5 w-5" />
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
