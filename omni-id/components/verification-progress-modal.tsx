"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useLanguage } from "@/components/language-provider"
import { Loader2, CheckCircle, AlertCircle, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { VerificationResult } from "@/lib/ai-verification"

interface VerificationProgressModalProps {
  isOpen: boolean
  onClose: () => void
  verificationResult: VerificationResult | null
  isVerifying: boolean
}

export function VerificationProgressModal({
  isOpen,
  onClose,
  verificationResult,
  isVerifying,
}: VerificationProgressModalProps) {
  const { language } = useLanguage()

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            {language === "ar" ? "التحقق من الهوية" : "Identity Verification"}
          </DialogTitle>
        </DialogHeader>

        <div className="py-6 space-y-6">
          {isVerifying && (
            <div className="flex flex-col items-center justify-center gap-4 py-8">
              <Loader2 className="h-16 w-16 animate-spin text-primary" />
              <div className="text-center space-y-2">
                <p className="font-semibold text-lg">
                  {language === "ar" ? "جاري التحقق من هويتك..." : "Verifying your identity..."}
                </p>
                <p className="text-sm text-muted-foreground">
                  {language === "ar"
                    ? "يقوم الذكاء الاصطناعي بفحص البيانات والمستندات"
                    : "AI is checking data and documents"}
                </p>
              </div>
            </div>
          )}

          {!isVerifying && verificationResult && (
            <div className="space-y-4">
              {/* Status header */}
              <div className="flex items-center justify-center gap-3 py-4">
                {verificationResult.verified ? (
                  <CheckCircle className="h-16 w-16 text-green-500" />
                ) : (
                  <AlertCircle className="h-16 w-16 text-yellow-500" />
                )}
              </div>

              {/* Score */}
              <div className="text-center">
                <div className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  {verificationResult.score}%
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {language === "ar" ? "درجة التحقق" : "Verification Score"}
                </p>
              </div>

              {/* Message */}
              <div className="bg-muted/50 p-4 rounded-lg text-center">
                <p className="font-medium">{verificationResult.message}</p>
              </div>

              {/* Issues */}
              {verificationResult.issues.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-semibold text-sm">{language === "ar" ? "الملاحظات:" : "Issues Found:"}</h4>
                  <div className="space-y-2">
                    {verificationResult.issues.map((issue, index) => (
                      <div key={index} className="flex items-start gap-2 p-3 bg-muted/30 rounded-lg">
                        {issue.severity === "error" && (
                          <XCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                        )}
                        {issue.severity === "warning" && (
                          <AlertCircle className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                        )}
                        {issue.severity === "info" && (
                          <AlertCircle className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={
                                issue.severity === "error"
                                  ? "destructive"
                                  : issue.severity === "warning"
                                    ? "default"
                                    : "secondary"
                              }
                              className="text-xs"
                            >
                              {issue.field}
                            </Badge>
                          </div>
                          <p className="text-sm">{issue.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggestions */}
              {verificationResult.suggestions.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-semibold text-sm">{language === "ar" ? "التوصيات:" : "Suggestions:"}</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                    {verificationResult.suggestions.map((suggestion, index) => (
                      <li key={index}>{suggestion}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Close button */}
          {!isVerifying && (
            <Button onClick={onClose} className="w-full bg-gradient-to-r from-primary to-secondary">
              {language === "ar" ? "إغلاق" : "Close"}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
