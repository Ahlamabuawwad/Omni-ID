"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/components/language-provider"
import { Shield, Calendar, FileText, CheckCircle, Clock, XCircle } from "lucide-react"
import type { DigitalIdentity } from "@/lib/auth"

interface ViewIdentityModalProps {
  isOpen: boolean
  onClose: () => void
  identity: DigitalIdentity
}

export function ViewIdentityModal({ isOpen, onClose, identity }: ViewIdentityModalProps) {
  const { language } = useLanguage()

  const getStatusIcon = () => {
    switch (identity.status) {
      case "active":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case "pending":
        return <Clock className="h-5 w-5 text-yellow-500" />
      case "suspended":
        return <XCircle className="h-5 w-5 text-red-500" />
      default:
        return null
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            {language === "ar" ? "تفاصيل الهوية الرقمية" : "Digital Identity Details"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="flex items-center justify-center">
            <div className="h-24 w-24 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <Shield className="h-12 w-12 text-white" />
            </div>
          </div>

          <div className="text-center">
            <h2 className="text-2xl font-bold mb-1">{identity.name}</h2>
            <div className="flex items-center justify-center gap-2">
              {getStatusIcon()}
              <span className="text-sm text-muted-foreground">
                {identity.status === "active" && (language === "ar" ? "نشط" : "Active")}
                {identity.status === "pending" && (language === "ar" ? "قيد المراجعة" : "Pending")}
                {identity.status === "suspended" && (language === "ar" ? "معلق" : "Suspended")}
              </span>
            </div>
          </div>

          <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-3">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-xs text-muted-foreground">{language === "ar" ? "نوع الهوية" : "Identity Type"}</p>
                <p className="font-medium">{identity.type}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-xs text-muted-foreground">{language === "ar" ? "رقم الهوية" : "ID Number"}</p>
                <p className="font-medium font-mono text-sm">{identity.idNumber}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-xs text-muted-foreground">
                  {language === "ar" ? "المعرف اللامركزي (DID)" : "Decentralized ID (DID)"}
                </p>
                <p className="font-medium font-mono text-sm break-all">{identity.did}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-xs text-muted-foreground">{language === "ar" ? "تاريخ الإنشاء" : "Created Date"}</p>
                <p className="font-medium">
                  {new Date(identity.createdAt).toLocaleDateString(language === "ar" ? "ar-SA" : "en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
            </div>

            {identity.additionalInfo && (
              <div className="flex items-start gap-3">
                <FileText className="h-4 w-4 text-muted-foreground mt-1" />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">
                    {language === "ar" ? "معلومات إضافية" : "Additional Info"}
                  </p>
                  <p className="font-medium">{identity.additionalInfo}</p>
                </div>
              </div>
            )}
          </div>

          {identity.verified && (
            <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <p className="text-sm text-green-600 dark:text-green-400">
                {language === "ar" ? "هوية موثقة ومعتمدة" : "Verified and Certified Identity"}
              </p>
            </div>
          )}

          <Button onClick={onClose} className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90">
            {language === "ar" ? "إغلاق" : "Close"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
