"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { PiLoginButton } from "@/components/pi-login-button"
import { useLanguage } from "@/components/language-provider"
import { CheckCircle2 } from "lucide-react"

interface LoginPromptDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  message?: string
}

export function LoginPromptDialog({ open, onOpenChange, message }: LoginPromptDialogProps) {
  const { language } = useLanguage()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-[#7A4DFE] to-[#5CFFEE] flex items-center justify-center mb-4">
            <svg className="h-8 w-8 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" />
            </svg>
          </div>
          <DialogTitle className="text-center text-xl font-semibold">
            {language === "ar" ? "مشاركة المعلومات مع omni-id؟" : "Share information with omni-id?"}
          </DialogTitle>
          <DialogDescription className="text-center space-y-4 pt-2">
            <p className="text-sm text-foreground">
              {language === "ar"
                ? "omni-id يطلب البيانات أو الأذونات التالية:"
                : "omni-id is requesting the following data or permissions:"}
            </p>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-4">
          <div className="flex items-start gap-3 px-2">
            <CheckCircle2 className="h-5 w-5 text-[#7A4DFE] mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-medium text-sm">{language === "ar" ? "المصادقة" : "Auth"}</p>
              <p className="text-xs text-muted-foreground">
                {language === "ar"
                  ? "مصادقتك على هذا التطبيق باستخدام حساب Pi الخاص بك"
                  : "Authenticate you on this app with your Pi account"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 px-2">
            <CheckCircle2 className="h-5 w-5 text-[#7A4DFE] mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-medium text-sm">{language === "ar" ? "اسم المستخدم" : "Username"}</p>
              <p className="text-xs text-muted-foreground">
                {language === "ar" ? "اسم مستخدم Pi الخاص بك" : "Your Pi username"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 px-2">
            <CheckCircle2 className="h-5 w-5 text-[#7A4DFE] mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-medium text-sm">{language === "ar" ? "عنوان المحفظة" : "Wallet address"}</p>
              <p className="text-xs text-muted-foreground">
                {language === "ar" ? "عنوان محفظتك" : "Your wallet address"}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 border-t pt-4">
          <p className="text-xs text-muted-foreground text-center">
            {language === "ar"
              ? "سوف تظهر البيانات المطلوبة في ملفك الشخصي"
              : "The requested data will appear in your profile"}
          </p>

          <PiLoginButton variant="full" />
        </div>
      </DialogContent>
    </Dialog>
  )
}
