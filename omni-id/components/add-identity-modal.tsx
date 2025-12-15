"use client"

import type React from "react"
import { debugLogger } from "@/lib/debug-logger"
import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/components/language-provider"
import { useToast } from "@/components/ui/use-toast"
import {
  Car,
  Building2,
  User,
  Upload,
  ArrowLeft,
  Shield,
  Home,
  Wallet,
  Globe,
  Package,
  Bot,
  GraduationCap,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { useAuth } from "@/components/auth-provider"
import { generateDID, type DigitalIdentity, saveIdentityToDatabase } from "@/lib/auth"
import { verifyIdentityWithAI } from "@/lib/ai-verification"
import { VerificationProgressModal } from "@/components/verification-progress-modal"
import type { VerificationResult } from "@/lib/ai-verification"
import { extractIdNumberFromImage } from "@/lib/ocr-verification"
import { saveIdentityWithComparison } from "@/lib/identity-storage"

interface AddIdentityModalProps {
  isOpen: boolean
  onClose: () => void
}

type IdentityType =
  | "personal"
  | "vehicle"
  | "corporate"
  | "property"
  | "financial"
  | "access"
  | "supply"
  | "ai"
  | "education"
  | null

export function AddIdentityModal({ isOpen, onClose }: AddIdentityModalProps) {
  const { language } = useLanguage()
  const { toast } = useToast()
  const { user } = useAuth()
  const [selectedType, setSelectedType] = useState<IdentityType>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [isOcrVerifying, setIsOcrVerifying] = useState(false)
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null)
  const [showVerificationModal, setShowVerificationModal] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    idNumber: "",
    documentFile: null as File | null,
    additionalInfo: "",
    field1: "",
    field2: "",
  })

  const identityTypes = [
    {
      type: "personal" as IdentityType,
      icon: User,
      title: language === "ar" ? "هوية رقمية شخصية" : "Personal Digital Identity",
      subtitle:
        language === "ar" ? "للمستخدم الفردي - KYC، الصحة، التعليم" : "For Individual User - KYC, Health, Education",
      color: "from-primary to-primary/70",
      iconColor: "text-primary",
    },
    {
      type: "vehicle" as IdentityType,
      icon: Car,
      title: language === "ar" ? "هوية رقمية للمركبات" : "Vehicle Digital Identity",
      subtitle:
        language === "ar" ? "سيارة، دراجة، شاحنة - ملكية وتتبع" : "Car, Motorcycle, Truck - Ownership & Tracking",
      color: "from-secondary to-secondary/70",
      iconColor: "text-secondary",
    },
    {
      type: "corporate" as IdentityType,
      icon: Building2,
      title: language === "ar" ? "هوية رقمية للشركات" : "Business/Organization Identity",
      subtitle: language === "ar" ? "للشركات والمنظمات - عقود ذكية" : "For Companies & Organizations - Smart Contracts",
      color: "from-accent to-accent/70",
      iconColor: "text-accent",
    },
    {
      type: "property" as IdentityType,
      icon: Home,
      title: language === "ar" ? "هوية الممتلكات والأصول" : "Property & Asset Identity",
      subtitle:
        language === "ar" ? "عقارات، أراضي، أصول - ملكية رقمية" : "Real Estate, Land, Assets - Digital Ownership",
      color: "from-chart-1 to-chart-1/70",
      iconColor: "text-chart-1",
    },
    {
      type: "financial" as IdentityType,
      icon: Wallet,
      title: language === "ar" ? "هوية مالية / محفظة" : "Financial/Wallet Identity",
      subtitle: language === "ar" ? "محافظ رقمية - تحقق مالي" : "Digital Wallets - Financial Verification",
      color: "from-chart-2 to-chart-2/70",
      iconColor: "text-chart-2",
    },
    {
      type: "access" as IdentityType,
      icon: Globe,
      title: language === "ar" ? "هوية الوصول الرقمي" : "Digital Access Identity",
      subtitle: language === "ar" ? "تسجيل دخول موحد - SSO" : "Single Sign-On - SSO",
      color: "from-chart-3 to-chart-3/70",
      iconColor: "text-chart-3",
    },
    {
      type: "supply" as IdentityType,
      icon: Package,
      title: language === "ar" ? "هوية المنتج / سلسلة التوريد" : "Product/Supply Chain Identity",
      subtitle: language === "ar" ? "تتبع المنتجات - مكافحة التزييف" : "Product Tracking - Anti-Counterfeit",
      color: "from-chart-4 to-chart-4/70",
      iconColor: "text-chart-4",
    },
    {
      type: "ai" as IdentityType,
      icon: Bot,
      title: language === "ar" ? "هوية الذكاء الاصطناعي" : "AI & Agent Identity",
      subtitle: language === "ar" ? "وكلاء ذكاء اصطناعي - تفاعل آمن" : "AI Agents - Secure Interaction",
      color: "from-chart-5 to-chart-5/70",
      iconColor: "text-chart-5",
    },
    {
      type: "education" as IdentityType,
      icon: GraduationCap,
      title: language === "ar" ? "هوية التعليم والشهادات" : "Education & Credentials Identity",
      subtitle:
        language === "ar" ? "شهادات أكاديمية - جواز تعلم رقمي" : "Academic Credentials - Digital Learning Passport",
      color: "from-purple-500 to-pink-500",
      iconColor: "text-purple-500",
    },
  ]

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData({ ...formData, documentFile: e.target.files[0] })
    }
  }

  const finalizeVerification = async (verificationResult: VerificationResult, identityData: DigitalIdentity) => {
    try {
      console.log("[v0] Finalizing verification process")

      if (verificationResult.success === true && verificationResult.verified === true) {
        console.log("[v0] Verification successful, proceeding to save identity")

        const documentImageBase64 = formData.documentFile
          ? await new Promise<string>((resolve) => {
              const reader = new FileReader()
              reader.onloadend = () => resolve(reader.result as string)
              reader.readAsDataURL(formData.documentFile!)
            })
          : undefined

        const comparisonResult = await saveIdentityWithComparison(user?.id || "", identityData, documentImageBase64)

        if (comparisonResult.mismatch) {
          console.warn("[v0] Data mismatch detected, stopping save process")
          toast({
            title: language === "ar" ? "تعارض في البيانات" : "Data Mismatch",
            description: comparisonResult.message,
            variant: "destructive",
          })
          return
        }

        const saveResult = await saveIdentityToDatabase(identityData)
        console.log("[v0] Save result:", saveResult)

        if (saveResult.success) {
          if (saveResult.warning === "saved_locally") {
            toast({
              title: language === "ar" ? "تم الحفظ محلياً" : "Saved Locally",
              description:
                language === "ar"
                  ? "تم حفظ الهوية الرقمية محلياً. سيتم المزامنة مع الخادم لاحقاً."
                  : "Digital identity saved locally. Will sync with server later.",
              variant: "default",
            })
            console.log("[v0] Identity saved locally only, backend sync pending")
          } else {
            toast({
              title: language === "ar" ? "تم بنجاح" : "Success",
              description:
                comparisonResult.message ||
                (language === "ar"
                  ? "تم إنشاء وتوثيق الهوية الرقمية بنجاح"
                  : "Identity verified and saved successfully."),
            })
            console.log("[v0] Identity saved and synced successfully")
          }

          setTimeout(() => {
            setFormData({ name: "", idNumber: "", documentFile: null, additionalInfo: "", field1: "", field2: "" })
            setSelectedType(null)
            setVerificationResult(null)
            onClose()
          }, 3000)
        } else {
          throw new Error(saveResult.message || "Failed to save identity")
        }
      } else {
        console.log("[v0] Verification failed, identity not saved")
        toast({
          title: language === "ar" ? "فشل التحقق" : "Verification Failed",
          description:
            verificationResult.message ||
            (language === "ar"
              ? "لم يتم التحقق من الهوية. يرجى مراجعة البيانات والمحاولة مرة أخرى."
              : "Verification failed. Please correct your data."),
          variant: "destructive",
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

    debugLogger.info("Identity Creation", "Verification process started", {
      userId: user?.id,
      identityType: selectedType,
      hasDocument: !!formData.documentFile,
      enteredID: formData.idNumber,
    })

    console.log("[v0] verifyStart - userId:", user?.id, "type:", selectedType)

    try {
      if (formData.documentFile && formData.idNumber) {
        setIsOcrVerifying(true)
        console.log("[v0] Starting OCR verification for uploaded document")

        try {
          const ocrResult = await extractIdNumberFromImage(formData.documentFile, formData.idNumber, "ar", "JO")

          setIsOcrVerifying(false)
          debugLogger.info("Identity Creation", "OCR verification result", {
            success: ocrResult.success,
            match: ocrResult.match,
            confidence: ocrResult.confidence,
            extractedID: ocrResult.extractedID,
          })

          console.log("[v0] ocrResult:", ocrResult)

          if (!ocrResult.success) {
            toast({
              title: language === "ar" ? "خطأ في التحقق" : "Verification Error",
              description: ocrResult.message,
              variant: "destructive",
            })
            return
          }

          if (!ocrResult.match) {
            toast({
              title: language === "ar" ? "خطأ في التحقق" : "Verification Error",
              description:
                language === "ar"
                  ? "رقم الهوية لا يتطابق مع البطاقة المرفوعة. يرجى التحقق من إدخالك."
                  : "The ID number does not match the uploaded ID card. Please check your entry.",
              variant: "destructive",
            })
            return
          }

          toast({
            title: language === "ar" ? "تم التحقق من الوثيقة" : "Document Verified",
            description:
              language === "ar"
                ? `تطابق رقم الهوية بنجاح (${ocrResult.confidence}% دقة)`
                : `ID number matched successfully (${ocrResult.confidence}% accuracy)`,
          })
        } catch (error) {
          console.error("[v0] Unhandled OCR error:", error)
          console.log("[v0] Verification timed out or failed gracefully")
          setIsOcrVerifying(false)
          toast({
            title: language === "ar" ? "خطأ في التحقق" : "Verification Error",
            description:
              language === "ar"
                ? "تعذر التحقق من الوثيقة. يرجى المحاولة مرة أخرى."
                : "Unable to verify document. Please retry.",
            variant: "destructive",
          })
          return
        }
      }

      const identityData: DigitalIdentity = {
        id: `identity_${Date.now()}`,
        userId: user?.id || "",
        type: selectedType!,
        name: formData.name,
        idNumber: formData.idNumber,
        did: generateDID(),
        verified: false,
        status: "pending",
        additionalInfo: formData.additionalInfo,
        field1: formData.field1,
        field2: formData.field2,
        documentName: formData.documentFile?.name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        showIdentity: true,
      }

      setShowVerificationModal(true)
      setIsVerifying(true)

      try {
        const verificationPromise = verifyIdentityWithAI(identityData)
        const timeoutPromise = new Promise<VerificationResult>((resolve) => {
          setTimeout(() => {
            console.log("[v0] Verification timeout reached after 10 seconds")
            debugLogger.warn("Identity Creation", "AI verification timeout", {
              identityId: identityData.id,
              timeout: "10s",
            })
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
        debugLogger.info("Identity Creation", "AI verification completed", {
          verified: verificationResult.verified,
          score: verificationResult.score,
          success: verificationResult.success,
        })
        console.log("[v0] verifyResult:", verificationResult)

        setVerificationResult(verificationResult)
        setIsVerifying(false)

        identityData.verified = verificationResult.verified
        identityData.status = verificationResult.verified ? "active" : "pending"

        await finalizeVerification(verificationResult, identityData)
      } catch (error) {
        console.error("[v0] Unhandled verification error:", error)
        debugLogger.error("Identity Creation", "Unhandled verification error", {
          error: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined,
        })
        console.log("[v0] Verification timed out or failed gracefully")
        setIsVerifying(false)
        setShowVerificationModal(false)
        toast({
          title: language === "ar" ? "خطأ في التحقق" : "Verification Error",
          description:
            language === "ar"
              ? "تعذر التحقق من الهوية. يرجى المحاولة مرة أخرى."
              : "Unable to verify identity. Please retry.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Error in submit handler:", error)
      debugLogger.error("Identity Creation", "Submit handler error", {
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      })
      setIsVerifying(false)
      setIsOcrVerifying(false)
      setShowVerificationModal(false)
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: language === "ar" ? "فشل إنشاء الهوية الرقمية" : "Failed to create digital identity",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
      setIsOcrVerifying(false)
      setIsVerifying(false)
    }
  }

  const getFormFields = () => {
    switch (selectedType) {
      case "personal":
        return {
          nameLabel: language === "ar" ? "الاسم الكامل" : "Full Name",
          namePlaceholder: language === "ar" ? "أدخل اسمك الكامل" : "Enter your full name",
          idLabel: language === "ar" ? "رقم الهوية الوطنية" : "National ID Number",
          idPlaceholder: language === "ar" ? "أدخل رقم الهوية" : "Enter ID number",
          documentLabel: language === "ar" ? "صورة بطاقة الهوية" : "ID Card Image",
          additionalLabel: language === "ar" ? "تاريخ الميلاد" : "Date of Birth",
          additionalPlaceholder: language === "ar" ? "YYYY-MM-DD" : "YYYY-MM-DD",
          field1Label: language === "ar" ? "العنوان" : "Address",
          field1Placeholder: language === "ar" ? "أدخل عنوانك" : "Enter your address",
          field2Label: language === "ar" ? "الاستخدام (KYC، صحة، تعليم)" : "Use Case (KYC, Health, Education)",
          field2Placeholder: language === "ar" ? "حدد الاستخدام" : "Specify use case",
        }
      case "vehicle":
        return {
          nameLabel: language === "ar" ? "اسم المالك / رقم المركبة" : "Owner Name / Vehicle Number",
          namePlaceholder: language === "ar" ? "أدخل الاسم أو رقم المركبة" : "Enter name or vehicle number",
          idLabel: language === "ar" ? "رقم الشاسيه" : "Chassis Number",
          idPlaceholder: language === "ar" ? "أدخل رقم الشاسيه" : "Enter chassis number",
          documentLabel: language === "ar" ? "وثيقة الملكية / الاستمارة" : "Ownership Document / Registration",
          additionalLabel: language === "ar" ? "نوع المركبة" : "Vehicle Type",
          additionalPlaceholder: language === "ar" ? "سيارة، دراجة، شاحنة..." : "Car, Motorcycle, Truck...",
          field1Label: language === "ar" ? "تاريخ الفحص" : "Inspection Date",
          field1Placeholder: language === "ar" ? "YYYY-MM-DD" : "YYYY-MM-DD",
          field2Label: language === "ar" ? "رقم التأمين" : "Insurance Number",
          field2Placeholder: language === "ar" ? "أدخل رقم التأمين" : "Enter insurance number",
        }
      case "corporate":
        return {
          nameLabel: language === "ar" ? "اسم الشركة / المنظمة" : "Company / Organization Name",
          namePlaceholder: language === "ar" ? "أدخل اسم الشركة" : "Enter company name",
          idLabel: language === "ar" ? "رقم السجل التجاري" : "Commercial Registration Number",
          idPlaceholder: language === "ar" ? "أدخل رقم السجل" : "Enter registration number",
          documentLabel: language === "ar" ? "وثيقة التسجيل التجاري" : "Commercial Registration Document",
          additionalLabel: language === "ar" ? "نوع النشاط" : "Business Type",
          additionalPlaceholder: language === "ar" ? "تجارة، خدمات، صناعة..." : "Trade, Services, Industry...",
          field1Label: language === "ar" ? "الرقم الضريبي" : "Tax Number",
          field1Placeholder: language === "ar" ? "أدخل الرقم الضريبي" : "Enter tax number",
          field2Label: language === "ar" ? "عدد الموظفين" : "Number of Employees",
          field2Placeholder: language === "ar" ? "أدخل عدد الموظفين" : "Enter number of employees",
        }
      case "property":
        return {
          nameLabel: language === "ar" ? "اسم العقار / الأصل" : "Property / Asset Name",
          namePlaceholder: language === "ar" ? "منزل، أرض، مبنى..." : "House, Land, Building...",
          idLabel: language === "ar" ? "رقم السند / الملكية" : "Deed / Ownership Number",
          idPlaceholder: language === "ar" ? "أدخل رقم السند" : "Enter deed number",
          documentLabel: language === "ar" ? "وثيقة الملكية" : "Ownership Document",
          additionalLabel: language === "ar" ? "نوع العقار" : "Property Type",
          additionalPlaceholder: language === "ar" ? "سكني، تجاري، صناعي..." : "Residential, Commercial, Industrial...",
          field1Label: language === "ar" ? "الموقع / العنوان" : "Location / Address",
          field1Placeholder: language === "ar" ? "أدخل الموقع" : "Enter location",
          field2Label: language === "ar" ? "المساحة (متر مربع)" : "Area (sq meters)",
          field2Placeholder: language === "ar" ? "أدخل المساحة" : "Enter area",
        }
      case "financial":
        return {
          nameLabel: language === "ar" ? "اسم المحفظة" : "Wallet Name",
          namePlaceholder: language === "ar" ? "محفظة Pi، محفظة بنكية..." : "Pi Wallet, Bank Wallet...",
          idLabel: language === "ar" ? "عنوان المحفظة / رقم الحساب" : "Wallet Address / Account Number",
          idPlaceholder: language === "ar" ? "أدخل عنوان المحفظة" : "Enter wallet address",
          documentLabel: language === "ar" ? "إثبات الملكية" : "Proof of Ownership",
          additionalLabel: language === "ar" ? "نوع المحفظة" : "Wallet Type",
          additionalPlaceholder: language === "ar" ? "عملة رقمية، بنكية..." : "Crypto, Banking...",
          field1Label: language === "ar" ? "الشبكة / البنك" : "Network / Bank",
          field1Placeholder: language === "ar" ? "Pi Network، البنك الأهلي..." : "Pi Network, National Bank...",
          field2Label: language === "ar" ? "الرصيد الأولي" : "Initial Balance",
          field2Placeholder: language === "ar" ? "اختياري" : "Optional",
        }
      case "access":
        return {
          nameLabel: language === "ar" ? "اسم الهوية الرقمية" : "Digital Identity Name",
          namePlaceholder: language === "ar" ? "اسم المستخدم الموحد" : "Unified username",
          idLabel: language === "ar" ? "معرف الهوية (DID)" : "Digital Identity ID (DID)",
          idPlaceholder: language === "ar" ? "did:omni:..." : "did:omni:...",
          documentLabel: language === "ar" ? "صورة الملف الشخصي" : "Profile Picture",
          additionalLabel: language === "ar" ? "البريد الإلكتروني" : "Email",
          additionalPlaceholder: language === "ar" ? "email@example.com" : "email@example.com",
          field1Label: language === "ar" ? "المواقع المرتبطة" : "Linked Websites",
          field1Placeholder: language === "ar" ? "قائمة المواقع المصرح بها" : "List of authorized websites",
          field2Label: language === "ar" ? "نوع الوصول" : "Access Type",
          field2Placeholder: language === "ar" ? "SSO، OAuth، Web3..." : "SSO, OAuth, Web3...",
        }
      case "supply":
        return {
          nameLabel: language === "ar" ? "اسم المنتج" : "Product Name",
          namePlaceholder: language === "ar" ? "أدخل اسم المنتج" : "Enter product name",
          idLabel: language === "ar" ? "رقم المنتج / الباركود" : "Product Number / Barcode",
          idPlaceholder: language === "ar" ? "SKU أو رقم تسلسلي" : "SKU or serial number",
          documentLabel: language === "ar" ? "صورة المنتج / الشهادة" : "Product Image / Certificate",
          additionalLabel: language === "ar" ? "المصنع / المصدر" : "Manufacturer / Source",
          additionalPlaceholder: language === "ar" ? "اسم المصنع" : "Manufacturer name",
          field1Label: language === "ar" ? "تاريخ الإنتاج" : "Production Date",
          field1Placeholder: language === "ar" ? "YYYY-MM-DD" : "YYYY-MM-DD",
          field2Label: language === "ar" ? "العلامة التجارية" : "Brand",
          field2Placeholder: language === "ar" ? "اسم العلامة التجارية" : "Brand name",
        }
      case "ai":
        return {
          nameLabel: language === "ar" ? "اسم الوكيل الذكي / AI" : "AI Agent Name",
          namePlaceholder: language === "ar" ? "اسم البوت أو الوكيل" : "Bot or agent name",
          idLabel: language === "ar" ? "معرف الوكيل (Agent ID)" : "Agent ID",
          idPlaceholder: language === "ar" ? "agent_..." : "agent_...",
          documentLabel: language === "ar" ? "شهادة التحقق" : "Verification Certificate",
          additionalLabel: language === "ar" ? "نوع الذكاء الاصطناعي" : "AI Type",
          additionalPlaceholder: language === "ar" ? "GPT، Claude، مخصص..." : "GPT, Claude, Custom...",
          field1Label: language === "ar" ? "الغرض / الوظيفة" : "Purpose / Function",
          field1Placeholder: language === "ar" ? "خدمة عملاء، تحليل..." : "Customer service, Analysis...",
          field2Label: language === "ar" ? "المطور / المالك" : "Developer / Owner",
          field2Placeholder: language === "ar" ? "اسم المطور" : "Developer name",
        }
      case "education":
        return {
          nameLabel: language === "ar" ? "اسم الطالب / الخريج" : "Student / Graduate Name",
          namePlaceholder: language === "ar" ? "الاسم الكامل" : "Full name",
          idLabel: language === "ar" ? "رقم الشهادة / الطالب" : "Certificate / Student Number",
          idPlaceholder: language === "ar" ? "رقم الشهادة" : "Certificate number",
          documentLabel: language === "ar" ? "صورة الشهادة" : "Certificate Image",
          additionalLabel: language === "ar" ? "المؤسسة التعليمية" : "Educational Institution",
          additionalPlaceholder: language === "ar" ? "اسم الجامعة أو المدرسة" : "University or school name",
          field1Label: language === "ar" ? "التخصص / المجال" : "Major / Field",
          field1Placeholder: language === "ar" ? "هندسة، طب، إدارة..." : "Engineering, Medicine, Management...",
          field2Label: language === "ar" ? "تاريخ التخرج" : "Graduation Date",
          field2Placeholder: language === "ar" ? "YYYY-MM-DD" : "YYYY-MM-DD",
        }
      default:
        return null
    }
  }

  const formFields = getFormFields()

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              {selectedType && (
                <Button variant="ghost" size="sm" onClick={() => setSelectedType(null)} className="h-8 w-8 p-0 mr-2">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              )}
              <Shield className="h-5 w-5 text-primary" />
              {language === "ar" ? "إضافة هوية رقمية" : "Add Digital Identity"}
            </DialogTitle>
          </DialogHeader>

          {!selectedType ? (
            <div className="space-y-3 py-4">
              <p className="text-sm text-muted-foreground mb-4">
                {language === "ar"
                  ? "اختر نوع الهوية الرقمية التي تريد إنشاءها:"
                  : "Choose the type of digital identity you want to create:"}
              </p>

              {identityTypes.map((type) => {
                const Icon = type.icon
                return (
                  <Card
                    key={type.type}
                    className="p-4 cursor-pointer hover:shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
                    onClick={() => setSelectedType(type.type)}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`h-14 w-14 rounded-xl bg-gradient-to-br ${type.color} flex items-center justify-center text-white flex-shrink-0`}
                      >
                        <Icon className="h-7 w-7" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-base mb-1">{type.title}</h3>
                        <p className="text-xs text-muted-foreground">{type.subtitle}</p>
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">{formFields?.nameLabel}</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder={formFields?.namePlaceholder}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="idNumber">{formFields?.idLabel}</Label>
                <Input
                  id="idNumber"
                  value={formData.idNumber}
                  onChange={(e) => setFormData({ ...formData, idNumber: e.target.value })}
                  placeholder={formFields?.idPlaceholder}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="additionalInfo">{formFields?.additionalLabel}</Label>
                <Input
                  id="additionalInfo"
                  value={formData.additionalInfo}
                  onChange={(e) => setFormData({ ...formData, additionalInfo: e.target.value })}
                  placeholder={formFields?.additionalPlaceholder}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="field1">{formFields?.field1Label}</Label>
                <Input
                  id="field1"
                  value={formData.field1}
                  onChange={(e) => setFormData({ ...formData, field1: e.target.value })}
                  placeholder={formFields?.field1Placeholder}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="field2">{formFields?.field2Label}</Label>
                <Input
                  id="field2"
                  value={formData.field2}
                  onChange={(e) => setFormData({ ...formData, field2: e.target.value })}
                  placeholder={formFields?.field2Placeholder}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="document" className="flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  {formFields?.documentLabel}
                </Label>
                <Input
                  id="document"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  required
                  className="cursor-pointer"
                />
                {formData.documentFile && (
                  <p className="text-xs text-muted-foreground">
                    {language === "ar" ? "الملف المحدد:" : "Selected file:"} {formData.documentFile.name}
                  </p>
                )}
              </div>

              <div className="bg-muted/50 p-3 rounded-lg">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {language === "ar"
                    ? "سيتم مراجعة هويتك الرقمية والتحقق منها خلال 24-48 ساعة. ستتلقى إشعاراً عند اكتمال المراجعة."
                    : "Your digital identity will be reviewed and verified within 24-48 hours. You will receive a notification when the review is complete."}
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setSelectedType(null)} className="flex-1">
                  {language === "ar" ? "رجوع" : "Back"}
                </Button>
                <Button type="button" variant="ghost" onClick={onClose} className="flex-1">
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
          )}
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
