"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useLanguage } from "@/components/language-provider"
import { useAuth } from "@/components/auth-provider"
import { login, register, requestPasswordReset, resetPassword } from "@/lib/auth"
import { useToast } from "@/components/ui/use-toast"
import { Eye, EyeOff, Mail, Lock, User, Phone } from "lucide-react"
import { PiLoginButton } from "@/components/pi-login-button"

type AuthMode = "login" | "register" | "reset" | "reset-confirm"

export function AuthScreen() {
  const [mode, setMode] = useState<AuthMode>("login")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [resetToken, setResetToken] = useState("")
  const [stayLoggedIn, setStayLoggedIn] = useState(false)

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    phone: "",
  })

  const { t } = useLanguage()
  const { refreshUser } = useAuth()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (mode === "login") {
        const result = login(formData.email, formData.password, stayLoggedIn)
        if (result.success) {
          toast({
            title: t("auth.loginSuccess"),
            description: t("auth.welcomeBack"),
          })
          refreshUser()
        } else {
          toast({
            title: t("auth.loginError"),
            description: result.message,
            variant: "destructive",
          })
        }
      } else if (mode === "register") {
        if (formData.password !== formData.confirmPassword) {
          toast({
            title: t("auth.registerError"),
            description: t("auth.passwordMismatch"),
            variant: "destructive",
          })
          setIsLoading(false)
          return
        }

        const result = register(formData.email, formData.password, formData.name, formData.phone)
        if (result.success) {
          toast({
            title: t("auth.registerSuccess"),
            description: t("auth.accountCreated"),
          })
          login(formData.email, formData.password, stayLoggedIn)
          refreshUser()
        } else {
          toast({
            title: t("auth.registerError"),
            description: result.message,
            variant: "destructive",
          })
        }
      } else if (mode === "reset") {
        const result = requestPasswordReset(formData.email)
        if (result.success) {
          toast({
            title: t("auth.resetSuccess"),
            description: t("auth.resetEmailSent"),
          })
          if (result.resetToken) {
            setResetToken(result.resetToken)
            setMode("reset-confirm")
          }
        } else {
          toast({
            title: t("auth.resetError"),
            description: result.message,
            variant: "destructive",
          })
        }
      } else if (mode === "reset-confirm") {
        const result = resetPassword(resetToken, formData.password)
        if (result.success) {
          toast({
            title: t("auth.resetSuccess"),
            description: t("auth.passwordChanged"),
          })
          setMode("login")
          setResetToken("")
        } else {
          toast({
            title: t("auth.resetError"),
            description: result.message,
            variant: "destructive",
          })
        }
      }
    } catch (error) {
      toast({
        title: t("auth.error"),
        description: t("auth.somethingWrong"),
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-primary via-primary/80 to-accent">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-4">
            <span className="text-2xl font-bold text-white">O</span>
          </div>
          <CardTitle className="text-2xl font-bold">
            {mode === "login" && t("auth.login")}
            {mode === "register" && t("auth.register")}
            {mode === "reset" && t("auth.resetPassword")}
            {mode === "reset-confirm" && t("auth.setNewPassword")}
          </CardTitle>
          <CardDescription>
            {mode === "login" && t("auth.loginDescription")}
            {mode === "register" && t("auth.registerDescription")}
            {mode === "reset" && t("auth.resetDescription")}
            {mode === "reset-confirm" && t("auth.resetConfirmDescription")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="name">{t("auth.fullName")}</Label>
                  <div className="relative">
                    <User className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="name"
                      type="text"
                      placeholder={t("auth.fullNamePlaceholder")}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      className="pr-10"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">{t("auth.phone")}</Label>
                  <div className="relative">
                    <Phone className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder={t("auth.phonePlaceholder")}
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="pr-10"
                    />
                  </div>
                </div>
              </>
            )}

            {mode !== "reset-confirm" && (
              <div className="space-y-2">
                <Label htmlFor="email">{t("auth.email")}</Label>
                <div className="relative">
                  <Mail className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder={t("auth.emailPlaceholder")}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    className="pr-10"
                  />
                </div>
              </div>
            )}

            {mode !== "reset" && (
              <div className="space-y-2">
                <Label htmlFor="password">{t("auth.password")}</Label>
                <div className="relative">
                  <Lock className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder={t("auth.passwordPlaceholder")}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                    className="pr-20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3 top-3 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {(mode === "register" || mode === "reset-confirm") && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">{t("auth.confirmPassword")}</Label>
                <div className="relative">
                  <Lock className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    placeholder={t("auth.confirmPasswordPlaceholder")}
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    required
                    className="pr-10"
                  />
                </div>
              </div>
            )}

            {(mode === "login" || mode === "register") && (
              <div className="flex items-center space-x-2 space-x-reverse">
                <input
                  type="checkbox"
                  id="stayLoggedIn"
                  checked={stayLoggedIn}
                  onChange={(e) => setStayLoggedIn(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
                <Label htmlFor="stayLoggedIn" className="text-sm font-normal cursor-pointer">
                  {t("auth.stayLoggedIn")}
                </Label>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading
                ? t("auth.loading")
                : mode === "login"
                  ? t("auth.login")
                  : mode === "register"
                    ? t("auth.register")
                    : t("auth.submit")}
            </Button>

            {(mode === "login" || mode === "register") && (
              <>
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">{t("auth.orContinueWith")}</span>
                  </div>
                </div>

                <PiLoginButton />
              </>
            )}

            {(mode === "login" || mode === "register") && (
              <div className="text-center space-y-2">
                <button type="button" onClick={() => setMode("reset")} className="text-sm text-primary hover:underline">
                  {t("auth.forgotPassword")}
                </button>
                <div className="text-sm text-muted-foreground">
                  {t("auth.noAccount")}{" "}
                  <button
                    type="button"
                    onClick={() => setMode("register")}
                    className="text-primary hover:underline font-medium"
                  >
                    {t("auth.registerNow")}
                  </button>
                </div>
              </div>
            )}

            {(mode === "register" || mode === "reset" || mode === "reset-confirm") && (
              <button
                type="button"
                onClick={() => {
                  setMode("login")
                  setResetToken("")
                }}
                className="text-sm text-primary hover:underline"
              >
                {t("auth.backToLogin")}
              </button>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
