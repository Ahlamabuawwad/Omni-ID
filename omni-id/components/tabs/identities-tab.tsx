"use client"

import type React from "react"

import { useState, useCallback, useEffect } from "react"
import { Plus, Shield, ChevronRight, Eye, EyeOff, Pencil, Trash2 } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/components/language-provider"
import { AddIdentityModal } from "@/components/add-identity-modal"
import { ViewIdentityModal } from "@/components/view-identity-modal"
import { EditIdentityModal } from "@/components/edit-identity-modal"
import { DeleteConfirmationModal } from "@/components/delete-confirmation-modal"
import { toast } from "sonner"
import { useAuth } from "@/components/auth-provider"
import { getUserIdentities, toggleIdentityDisplayStatus, deleteIdentity, type DigitalIdentity } from "@/lib/auth"

export function IdentitiesTab() {
  const { t, language } = useLanguage()
  const { user } = useAuth()
  const [isAddIdentityOpen, setIsAddIdentityOpen] = useState(false)
  const [selectedIdentity, setSelectedIdentity] = useState<DigitalIdentity | null>(null)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [identityToDelete, setIdentityToDelete] = useState<string | null>(null)
  const [identities, setIdentities] = useState<DigitalIdentity[]>([])

  // Load identities on mount and when modal closes
  const loadIdentities = useCallback(() => {
    if (user?.id) {
      const userIdentities = getUserIdentities(user.id)
      setIdentities(userIdentities)
    }
  }, [user?.id])

  useEffect(() => {
    loadIdentities()
  }, [loadIdentities])

  const toggleIdentityVisibility = useCallback(
    (identityId: string) => {
      const result = toggleIdentityDisplayStatus(identityId)

      if (result.success) {
        // Update local state
        setIdentities((prev) =>
          prev.map((identity) =>
            identity.id === identityId ? { ...identity, showIdentity: result.visible ?? true } : identity,
          ),
        )

        const message = result.visible
          ? language === "ar"
            ? "تم عرض الهوية بنجاح"
            : "Identity displayed successfully"
          : language === "ar"
            ? "تم إخفاء الهوية بنجاح"
            : "Identity hidden successfully"

        toast.success(language === "ar" ? "تم بنجاح" : "Success", {
          description: message,
        })
      }
    },
    [language],
  )

  const handleDeleteConfirm = useCallback(() => {
    if (!identityToDelete) return

    const result = deleteIdentity(identityToDelete)

    if (result.success) {
      // Remove deleted identity from state and refresh list
      setIdentities((prev) => prev.filter((i) => i.id !== identityToDelete))
      toast.success(language === "ar" ? "تم بنجاح" : "Success", {
        description: language === "ar" ? "تم حذف الهوية بنجاح" : "Identity deleted successfully",
      })
    } else {
      toast.error(language === "ar" ? "خطأ" : "Error", {
        description: result.message,
      })
    }

    setIdentityToDelete(null)
  }, [identityToDelete, language])

  const handleDeleteClick = useCallback((identityId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setIdentityToDelete(identityId)
    setIsDeleteModalOpen(true)
  }, [])

  const handleView = useCallback((identity: DigitalIdentity) => {
    setSelectedIdentity(identity)
    setIsViewModalOpen(true)
  }, [])

  const handleEdit = useCallback((identity: DigitalIdentity, e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedIdentity(identity)
    setIsEditModalOpen(true)
  }, [])

  const getIdentityTypeLabel = (type: string) => {
    const labels: Record<string, { ar: string; en: string }> = {
      personal: { ar: "شخصية", en: "Personal" },
      vehicle: { ar: "مركبة", en: "Vehicle" },
      corporate: { ar: "شركة", en: "Corporate" },
      property: { ar: "عقار", en: "Property" },
      financial: { ar: "مالية", en: "Financial" },
      access: { ar: "وصول رقمي", en: "Digital Access" },
      supply: { ar: "سلسلة توريد", en: "Supply Chain" },
      ai: { ar: "ذكاء اصطناعي", en: "AI Agent" },
      education: { ar: "تعليم", en: "Education" },
    }
    return labels[type]?.[language] || type
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/10 text-green-600 dark:text-green-400"
      case "pending":
        return "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400"
      case "suspended":
        return "bg-red-500/10 text-red-600 dark:text-red-400"
      default:
        return "bg-gray-500/10 text-gray-600 dark:text-gray-400"
    }
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, { ar: string; en: string }> = {
      active: { ar: "نشط", en: "Active" },
      pending: { ar: "قيد المراجعة", en: "Pending" },
      suspended: { ar: "معلق", en: "Suspended" },
    }
    return labels[status]?.[language] || status
  }

  const IdentityCard = ({ identity }: { identity: DigitalIdentity }) => (
    <Card
      className="p-4 hover:shadow-lg transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
      onClick={() => handleView(identity)}
    >
      <div className="flex items-start gap-4">
        <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white flex-shrink-0">
          <Shield className="h-7 w-7" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold text-base">{identity.name}</h3>
            {identity.verified && <Shield className="h-4 w-4 text-green-500" />}
          </div>

          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs px-2 py-1 rounded-full bg-secondary/10 text-secondary font-medium">
              {getIdentityTypeLabel(identity.type)}
            </span>
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(identity.status)}`}>
              {getStatusLabel(identity.status)}
            </span>
          </div>

          <div
            className={`transition-all duration-500 ease-in-out overflow-hidden ${
              identity.showIdentity !== false ? "max-h-32 opacity-100" : "max-h-0 opacity-0"
            }`}
          >
            {identity.showIdentity !== false && (
              <>
                <p className="text-xs text-muted-foreground font-mono mb-1">{identity.did}</p>
                <p className="text-xs text-muted-foreground">
                  {language === "ar" ? "رقم الهوية:" : "ID:"} {identity.idNumber}
                </p>
                <p className="text-xs text-muted-foreground">
                  {language === "ar" ? "تاريخ الإنشاء:" : "Created:"}{" "}
                  {new Date(identity.createdAt).toLocaleDateString(language === "ar" ? "ar-SA" : "en-US")}
                </p>
              </>
            )}
          </div>

          {identity.showIdentity === false && (
            <p className="text-xs text-muted-foreground italic transition-opacity duration-300">
              {language === "ar" ? "الهوية مخفية للخصوصية" : "Identity is hidden for privacy."}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={(e) => {
              e.stopPropagation()
              toggleIdentityVisibility(identity.id)
            }}
          >
            {identity.showIdentity !== false ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>

          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={(e) => handleEdit(identity, e)}>
            <Pencil className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
            onClick={(e) => handleDeleteClick(identity.id, e)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

        <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
      </div>
    </Card>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{language === "ar" ? "هوياتي الرقمية" : "My Digital Identities"}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {language === "ar" ? `إجمالي الهويات: ${identities.length}` : `Total Identities: ${identities.length}`}
          </p>
        </div>
        <Button
          size="sm"
          className="gap-2 bg-gradient-to-r from-primary to-secondary hover:opacity-90"
          onClick={() => setIsAddIdentityOpen(true)}
        >
          <Plus className="h-4 w-4" />
          {language === "ar" ? "إضافة هوية جديدة" : "Add New Identity"}
        </Button>
      </div>

      {identities.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="h-20 w-20 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <Shield className="h-10 w-10 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-lg mb-2">
                {language === "ar" ? "لا توجد هويات رقمية" : "No Digital Identities"}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                {language === "ar"
                  ? "ابدأ بإنشاء هويتك الرقمية الأولى للاستفادة من نظام Omni ID"
                  : "Start by creating your first digital identity to use the Omni ID system"}
              </p>
              <Button
                className="gap-2 bg-gradient-to-r from-primary to-secondary hover:opacity-90"
                onClick={() => setIsAddIdentityOpen(true)}
              >
                <Plus className="h-4 w-4" />
                {language === "ar" ? "إنشاء هوية جديدة" : "Create New Identity"}
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {identities.map((identity) => (
            <IdentityCard key={identity.id} identity={identity} />
          ))}
        </div>
      )}

      <AddIdentityModal
        isOpen={isAddIdentityOpen}
        onClose={() => {
          setIsAddIdentityOpen(false)
          loadIdentities()
        }}
      />

      {selectedIdentity && (
        <>
          <ViewIdentityModal
            isOpen={isViewModalOpen}
            onClose={() => {
              setIsViewModalOpen(false)
              setSelectedIdentity(null)
            }}
            identity={selectedIdentity}
          />

          <EditIdentityModal
            isOpen={isEditModalOpen}
            onClose={() => {
              setIsEditModalOpen(false)
              setSelectedIdentity(null)
              loadIdentities()
            }}
            identity={selectedIdentity}
          />
        </>
      )}

      <DeleteConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false)
          setIdentityToDelete(null)
        }}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}
