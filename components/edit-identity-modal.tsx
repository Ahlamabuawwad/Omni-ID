"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/components/language-provider"
import { Shield } from "lucide-react"
import { toast } from "sonner"
import { type DigitalIdentity, saveIdentityToDatabase } from "@/lib/auth"
import { verifyIdentityWithAI } from "@/lib/ai-verification"
import { VerificationProgressModal } from "@/components/verification-progress-modal"
import type { VerificationResult } from "@/lib/ai-verification"
import { extractIdNumberFromImage } from "@/lib/ocr-verification"

interface EditIdentityModalProps {
  isOpen: boolean
  onClose: () => void
  identity: DigitalIdentity
}

export function EditIdentityModal({ isOpen, onClose, identity }: EditIdentityModalProps) {
  const { language } = useLanguage()
  const [isLoading, setIsLoading] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null)
  const [showVerificationModal, setShowVerificationModal] = useState(false)
  const [formData, setFormData] = useState({
    name: identity.name,
    idNumber: identity.idNumber,
    additionalInfo: identity.additionalInfo || "",
    field1: identity.field1 || "",
    field2: identity.field2 || "",
  })
  const [documentFile, setDocumentFile] = useState<File | null>(null)
  const [isOcrVerifying, setIsOcrVerifying] = useState(false)

  const finalizeVerification = async (verificationResult: VerificationResult, updatedIdentity: DigitalIdentity) => {
    try {
      console.log("[v0] Finalizing verification process")

      if (verificationResult.success === true && verificationResult.verified === true) {
        console.log("[v0] Verification successful, proceeding to save identity")

        const saveResult = await saveIdentityToDatabase(updatedIdentity)
        console.log("[v0] Save result:", saveResult)

        if (saveResult.success) {
          if (saveResult.warning === "saved_locally") {
            toast.success(language === "ar" ? "تم الحفظ محلياً" : "Saved Locally", {
              description:
                language === "ar"
                  ? "تم حفظ التحديثات محلياً. سيتم المزامنة مع الخادم لاحقاً."
                  : "Updates saved locally. Will sync with server later.",
            })
            console.log("[v0] Identity updated locally only, backend sync pending")
          } else {
            toast.success(language === "ar" ? "تم بنجاح" : "Success", {
              description: language === "ar" ? "تم تحديث وتوثيق الهوية بنجاح" : "Identity saved successfully.",
            })
            console.log("[v0] Identity updated and synced successfully")
          }

          setTimeout(() => {
            setVerificationResult(null)
            onClose()
          }, 3000)
        } else {
          throw new Error(saveResult.message || "Failed to save identity")
        }
      } else {
        console.log("[v0] Verification failed, identity not saved")
        toast.error(language === "ar" ? "فشل التحقق" : "Verification Failed", {
          description:
            verificationResult.message ||
            (language === "ar"
              ? "لم يتم التحقق من الهوية. يرجى مراجعة البيانات والمحاولة مرة أخرى."
              : "Verification failed. Please correct your data."),
        })
      }
    } finally {
      setIsLoading(false)
      setIsVerifying(false)
      console.log("[v0] Verification process completed")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (documentFile && formData.idNumber) {
        setIsOcrVerifying(true)
        console.log("[v0] Starting OCR verification for updated document")

        try {
          const ocrResult = await extractIdNumberFromImage(documentFile, formData.idNumber, "ar", "JO")

          setIsOcrVerifying(false)
          console.log("[v0] OCR Result:", ocrResult)

          if (!ocrResult.success) {
            toast.error(language === "ar" ? "خطأ في التحقق" : "Verification Error", {
              description: ocrResult.message,
            })
            return
          }

          if (!ocrResult.match) {
            toast.error(language === "ar" ? "خطأ في التحقق" : "Verification Error", {
              description:
                language === "ar"
                  ? "رقم الهوية لا يتطابق مع البطاقة المرفوعة. يرجى التحقق من إدخالك."
                  : "The ID number does not match the uploaded ID card. Please check your entry.",
            })
            return
          }

          toast.success(language === "ar" ? "تم التحقق من الوثيقة" : "Document Verified", {
            description:
              language === "ar"
                ? `تطابق رقم الهوية بنجاح (${ocrResult.confidence}% دقة)`
                : `ID number matched successfully (${ocrResult.confidence}% accuracy)`,
          })
        } catch (error) {
          console.error("[v0] Unhandled OCR error:", error)
          console.log("[v0] Verification timed out or failed gracefully")
          setIsOcrVerifying(false)
          toast.error(language === "ar" ? "خطأ في التحقق" : "Verification Error", {
            description:
              language === "ar"
                ? "تعذر التحقق من الوثيقة. يرجى المحاولة مرة أخرى."
                : "Unable to verify document. Please retry.",
          })
          return
        }
      }

      const updatedIdentity: DigitalIdentity = {
        ...identity,
        name: formData.name,
        idNumber: formData.idNumber,
        additionalInfo: formData.additionalInfo,
        field1: formData.field1,
        field2: formData.field2,
        documentName: documentFile?.name || identity.documentName,
        updatedAt: new Date().toISOString(),
      }

      setShowVerificationModal(true)
      setIsVerifying(true)

      try {
        const verificationPromise = verifyIdentityWithAI(updatedIdentity)
        const timeoutPromise = new Promise<VerificationResult>((resolve) => {
          setTimeout(() => {
            console.log("[v0] Verification timeout reached after 10 seconds")
            resolve({
              success: false,
              verified: false,
              score: 0,
              issues: [],
              suggestions: [],
              message:
                language === "ar"
                  ? "انتهت مهلة التحقق. يرجى المحاولة مرة أخرى."
                  : "Verification timeout. Please try again.",
            })
          }, 10000)
        })

        const verificationResult = await Promise.race([verificationPromise, timeoutPromise])
        console.log("[v0] Verification result received:", verificationResult)

        setVerificationResult(verificationResult)
        setIsVerifying(false)

        updatedIdentity.verified = verificationResult.verified
        updatedIdentity.status = verificationResult.verified ? "active" : "pending"

        await finalizeVerification(verificationResult, updatedIdentity)
      } catch (error) {
        console.error("[v0] Unhandled verification error:", error)
        console.log("[v0] Verification timed out or failed gracefully")
        setIsVerifying(false)
        setShowVerificationModal(false)
        toast.error(language === "ar" ? "خطأ في التحقق" : "Verification Error", {
          description:
            language === "ar"
              ? "تعذر التحقق من الهوية. يرجى المحاولة مرة أخرى."
              : "Unable to verify identity. Please retry.",
        })
      }
    } catch (error) {
      console.error("[v0] Error in submit handler:", error)
      setIsVerifying(false)
      setIsOcrVerifying(false)
      setShowVerificationModal(false)
      toast.error(language === "ar" ? "خطأ" : "Error", {
        description: language === "ar" ? "فشل تحديث الهوية" : "Failed to update identity",
      })
    } finally {
      setIsLoading(false)
      setIsOcrVerifying(false)
      setIsVerifying(false)
    }
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              {language === "ar" ? "تعديل الهوية الرقمية" : "Edit Digital Identity"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">{language === "ar" ? "الاسم" : "Name"}</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="idNumber">{language === "ar" ? "رقم الهوية" : "ID Number"}</Label>
              <Input
                id="idNumber"
                value={formData.idNumber}
                onChange={(e) => setFormData({ ...formData, idNumber: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="additionalInfo">{language === "ar" ? "معلومات إضافية" : "Additional Info"}</Label>
              <Input
                id="additionalInfo"
                value={formData.additionalInfo}
                onChange={(e) => setFormData({ ...formData, additionalInfo: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="document">
                {language === "ar" ? "تحديث الوثيقة (اختياري)" : "Update Document (Optional)"}
              </Label>
              <Input
                id="document"
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setDocumentFile(e.target.files?.[0] || null)}
                className="cursor-pointer"
              />
              {documentFile && (
                <p className="text-xs text-muted-foreground">
                  {language === "ar" ? "الملف المحدد:" : "Selected file:"} {documentFile.name}
                </p>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1 bg-transparent">
                {language === "ar" ? "إلغاء" : "Cancel"}
              </Button>
              <Button
                type="submit"
                disabled={isLoading || isOcrVerifying}
                className="flex-1 bg-gradient-to-r from-primary to-secondary hover:opacity-90"
              >
                {isOcrVerifying
                  ? language === "ar"
                    ? "جاري فحص الوثيقة..."
                    : "Checking document..."
                  : isLoading
                    ? language === "ar"
                      ? "جاري الحفظ..."
                      : "Saving..."
                    : language === "ar"
                      ? "حفظ"
                      : "Save"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <VerificationProgressModal
        isOpen={showVerificationModal}
        onClose={() => setShowVerificationModal(false)}
        verificationResult={verificationResult}
        isVerifying={isVerifying}
      />
    </>
  )
}
