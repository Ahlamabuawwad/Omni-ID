"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { AlertTriangle } from "lucide-react"
import { useLanguage } from "@/components/language-provider"

interface DeleteConfirmationModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title?: string
  description?: string
}

export function DeleteConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
}: DeleteConfirmationModalProps) {
  const { language } = useLanguage()

  const defaultTitle = language === "ar" ? "تأكيد الحذف" : "Confirm Deletion"
  const defaultDescription =
    language === "ar"
      ? "هل أنت متأكد من حذف هذه الهوية؟ لا يمكن التراجع عن هذا الإجراء."
      : "Are you sure you want to delete this identity? This action cannot be undone."

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <DialogTitle className="text-xl">{title || defaultTitle}</DialogTitle>
          </div>
          <DialogDescription className="text-base pt-2">{description || defaultDescription}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-row gap-2 sm:gap-2">
          <Button variant="outline" onClick={onClose} className="flex-1 bg-transparent">
            {language === "ar" ? "إلغاء" : "Cancel"}
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              onConfirm()
              onClose()
            }}
            className="flex-1"
          >
            {language === "ar" ? "حذف" : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
