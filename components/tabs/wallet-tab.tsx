"use client"

import { useState, useEffect } from "react"
import {
  ArrowUpRight,
  ArrowDownLeft,
  Wallet,
  TrendingUp,
  ExternalLink,
  Download,
  Send,
  QrCode,
  Shield,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { useLanguage } from "@/components/language-provider"
import { useAuth } from "@/components/auth-provider"
import { useToast } from "@/hooks/use-toast"
import { PayWithPiButton } from "@/components/pay-with-pi-button"
import {
  getWalletBalance,
  getTransactions,
  sendPiPayment,
  transferFromOKX,
  generate2FACode,
  send2FACode,
  verify2FACode,
  formatPi,
  formatUsd,
  isPiBrowser,
  isOKXWallet,
  type Transaction,
  type WalletBalance,
} from "@/lib/payment"

export function WalletTab() {
  const { language, t } = useLanguage()
  const { user } = useAuth()
  const { toast } = useToast()

  const [balance, setBalance] = useState<WalletBalance | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [showSendDialog, setShowSendDialog] = useState(false)
  const [showReceiveDialog, setShowReceiveDialog] = useState(false)
  const [showOKXDialog, setShowOKXDialog] = useState(false)
  const [show2FADialog, setShow2FADialog] = useState(false)
  const [showPiPaymentDialog, setShowPiPaymentDialog] = useState(false)
  const [piPaymentAmount, setPiPaymentAmount] = useState("")
  const [piPaymentMemo, setPiPaymentMemo] = useState("")

  const [sendForm, setSendForm] = useState({ recipient: "", amount: "", description: "" })
  const [okxAmount, setOkxAmount] = useState("")
  const [verificationCode, setVerificationCode] = useState("")
  const [generatedCode, setGeneratedCode] = useState("")
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  const gateway = isPiBrowser() ? "Pi Browser" : isOKXWallet() ? "OKX Wallet" : "Web"

  // Load wallet data
  useEffect(() => {
    if (user) {
      setBalance(getWalletBalance(user.id))
      setTransactions(getTransactions(user.id))
    }
  }, [user])

  // Refresh transactions periodically
  useEffect(() => {
    if (!user) return

    const interval = setInterval(() => {
      setTransactions(getTransactions(user.id))
      setBalance(getWalletBalance(user.id))
    }, 2000)

    return () => clearInterval(interval)
  }, [user])

  const handleSend2FA = () => {
    if (!user) return

    const code = generate2FACode()
    setGeneratedCode(code)
    send2FACode(user.id, code)

    toast({
      title: language === "ar" ? "تم الإرسال" : "Sent",
      description:
        language === "ar"
          ? `رمز التحقق: ${code} (في الإنتاج، سيتم إرساله عبر الرسائل القصيرة)`
          : `Verification code: ${code} (In production, sent via SMS)`,
    })
  }

  const handleVerify2FA = () => {
    if (!user) return

    const result = verify2FACode(user.id, verificationCode)

    if (result.success) {
      toast({
        title: language === "ar" ? "تم التحقق" : "Verified",
        description: result.message,
      })
      setShow2FADialog(false)
      setVerificationCode("")

      // Execute pending action
      if (pendingAction) {
        pendingAction()
        setPendingAction(null)
      }
    } else {
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: result.message,
        variant: "destructive",
      })
    }
  }

  const handleSendPayment = async () => {
    if (!user) return

    const amount = Number.parseFloat(sendForm.amount)
    if (isNaN(amount) || amount <= 0) {
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: language === "ar" ? "المبلغ غير صحيح" : "Invalid amount",
        variant: "destructive",
      })
      return
    }

    if (!sendForm.recipient) {
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: language === "ar" ? "يرجى إدخال المستلم" : "Please enter recipient",
        variant: "destructive",
      })
      return
    }

    setIsProcessing(true)

    const result = await sendPiPayment(user.id, sendForm.recipient, amount, sendForm.description)

    if (result.success) {
      toast({
        title: language === "ar" ? "جاري المعالجة" : "Processing",
        description: language === "ar" ? "جاري معالجة الدفع..." : "Processing payment...",
      })

      // Wait for transaction to complete
      setTimeout(() => {
        setTransactions(getTransactions(user.id))
        setBalance(getWalletBalance(user.id))

        toast({
          title: language === "ar" ? "تم بنجاح" : "Success",
          description: language === "ar" ? "تم إرسال الدفع بنجاح" : "Payment sent successfully",
        })

        setShowSendDialog(false)
        setSendForm({ recipient: "", amount: "", description: "" })
        setIsProcessing(false)
      }, 2500)
    } else {
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: result.message,
        variant: "destructive",
      })
      setIsProcessing(false)
    }
  }

  const handleOKXTransfer = async () => {
    if (!user) return

    const amount = Number.parseFloat(okxAmount)
    if (isNaN(amount) || amount <= 0) {
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: language === "ar" ? "المبلغ غير صحيح" : "Invalid amount",
        variant: "destructive",
      })
      return
    }

    setIsProcessing(true)

    const result = await transferFromOKX(user.id, amount)

    if (result.success) {
      toast({
        title: language === "ar" ? "جاري المعالجة" : "Processing",
        description: language === "ar" ? "جاري معالجة التحويل من OKX..." : "Processing OKX transfer...",
      })

      setTimeout(() => {
        setTransactions(getTransactions(user.id))
        setBalance(getWalletBalance(user.id))

        toast({
          title: language === "ar" ? "تم بنجاح" : "Success",
          description: language === "ar" ? "تم التحويل من OKX بنجاح" : "OKX transfer completed successfully",
        })

        setShowOKXDialog(false)
        setOkxAmount("")
        setIsProcessing(false)
      }, 3500)
    } else {
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: result.message,
        variant: "destructive",
      })
      setIsProcessing(false)
    }
  }

  const initiateSendWith2FA = () => {
    setPendingAction(() => handleSendPayment)
    setShow2FADialog(true)
    handleSend2FA()
  }

  const initiateOKXWith2FA = () => {
    setPendingAction(() => handleOKXTransfer)
    setShow2FADialog(true)
    handleSend2FA()
  }

  const handlePiPaymentSuccess = (paymentId: string, txid: string) => {
    console.log("[v0] Pi payment successful:", { paymentId, txid })

    // Refresh wallet data
    if (user) {
      setTransactions(getTransactions(user.id))
      setBalance(getWalletBalance(user.id))
    }

    setShowPiPaymentDialog(false)
    setPiPaymentAmount("")
    setPiPaymentMemo("")
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle2 className="h-4 w-4 text-secondary" />
      case "pending":
        return <Loader2 className="h-4 w-4 text-accent animate-spin" />
      case "failed":
        return <XCircle className="h-4 w-4 text-destructive" />
      default:
        return null
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "success":
        return language === "ar" ? "مكتمل" : "Completed"
      case "pending":
        return language === "ar" ? "قيد المعالجة" : "Processing"
      case "failed":
        return language === "ar" ? "فشل" : "Failed"
      default:
        return status
    }
  }

  if (!balance) return null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("wallet.title")}</h1>
        <Badge variant="outline" className="gap-2">
          <Shield className="h-3 w-3" />
          {gateway}
        </Badge>
      </div>

      <Card className="p-6 bg-gradient-to-br from-primary via-secondary to-accent text-white border-0 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            <span className="text-sm font-medium opacity-90">{t("wallet.balance")}</span>
          </div>
          <Badge className="bg-white/20 text-white border-0 hover:bg-white/30">Pi Network</Badge>
        </div>

        <div className="mb-6">
          <div className="text-4xl font-bold mb-1">{formatPi(balance.pi)}</div>
          <div className="flex items-center gap-2 text-sm opacity-90">
            <span>≈ {formatUsd(balance.usd)}</span>
            <TrendingUp className="h-4 w-4" />
            <span className="text-xs">+2.5%</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Button
            onClick={() => setShowSendDialog(true)}
            className="bg-white text-primary hover:bg-white/90 hover:scale-105 active:scale-95 transition-all"
          >
            <ArrowUpRight className="h-4 w-4 mr-1" />
            {language === "ar" ? "إرسال" : "Send"}
          </Button>
          <Button
            onClick={() => setShowReceiveDialog(true)}
            className="bg-white text-primary hover:bg-white/90 hover:scale-105 active:scale-95 transition-all"
          >
            <ArrowDownLeft className="h-4 w-4 mr-1" />
            {language === "ar" ? "استقبال" : "Receive"}
          </Button>
          <Button
            onClick={() => setShowOKXDialog(true)}
            className="bg-white text-primary hover:bg-white/90 hover:scale-105 active:scale-95 transition-all"
          >
            <Download className="h-4 w-4 mr-1" />
            {language === "ar" ? "من OKX" : "From OKX"}
          </Button>
        </div>
      </Card>

      <Card className="p-5 bg-gradient-to-br from-accent/10 to-accent/5 border-accent/30">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-base">
            {language === "ar" ? "الدفع بواسطة Pi Network" : "Pay with Pi Network"}
          </h3>
          <Badge className="bg-accent/20 text-accent border-accent/30">Pi SDK v2.0</Badge>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          {language === "ar"
            ? "استخدم Pi SDK للدفع المباشر والآمن عبر شبكة Pi"
            : "Use Pi SDK for direct and secure payments via Pi Network"}
        </p>
        <Button
          onClick={() => setShowPiPaymentDialog(true)}
          className="w-full bg-gradient-to-r from-accent to-accent/80 hover:from-accent/90 hover:to-accent/70"
        >
          {language === "ar" ? "الدفع بواسطة Pi" : "Pay with Pi"}
        </Button>
      </Card>

      <Card className="p-5 bg-gradient-to-br from-accent/5 to-accent/10 border-accent/20">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-base">
            {language === "ar" ? "مراقب التحويل OKX → Pi" : "OKX → Pi Transfer Monitor"}
          </h3>
          <ExternalLink className="h-5 w-5 text-accent" />
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          {language === "ar"
            ? "مراقبة والتحقق من التحويلات من بورصة OKX إلى محفظة Pi الخاصة بك"
            : "Monitor and verify transfers from OKX exchange to your Pi wallet"}
        </p>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>
            {language === "ar" ? "آخر تحديث:" : "Last updated:"}{" "}
            {new Date(balance.lastUpdated).toLocaleString(language)}
          </span>
        </div>
      </Card>

      <div>
        <h2 className="font-bold text-lg mb-4">{language === "ar" ? "سجل المعاملات" : "Transaction History"}</h2>
        {transactions.length === 0 ? (
          <Card className="p-8 text-center">
            <Wallet className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
            <p className="text-muted-foreground">{language === "ar" ? "لا توجد معاملات بعد" : "No transactions yet"}</p>
          </Card>
        ) : (
          <Card className="divide-y divide-border">
            {transactions.map((tx) => (
              <div key={tx.id} className="p-4 flex items-center gap-4 hover:bg-muted/30 transition-colors">
                <div
                  className={`h-12 w-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    tx.type === "send" ? "bg-destructive/10 text-destructive" : "bg-secondary/10 text-secondary"
                  }`}
                >
                  {tx.type === "send" ? <ArrowUpRight className="h-6 w-6" /> : <ArrowDownLeft className="h-6 w-6" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-sm">
                      {tx.type === "send"
                        ? language === "ar"
                          ? `إرسال إلى ${tx.recipient}`
                          : `Sent to ${tx.recipient}`
                        : tx.type === "okx_transfer"
                          ? language === "ar"
                            ? "تحويل من OKX"
                            : "Transfer from OKX"
                          : language === "ar"
                            ? `استلام من ${tx.sender}`
                            : `Received from ${tx.sender}`}
                    </h3>
                    {getStatusIcon(tx.status)}
                  </div>
                  <p className="text-xs text-muted-foreground font-mono">{tx.hash}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline" className="text-xs">
                      {tx.gateway === "pi_network" ? "Pi Network" : "OKX"}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{getStatusText(tx.status)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(tx.timestamp).toLocaleString(language)}
                  </p>
                </div>

                <div className="text-right flex-shrink-0">
                  <div className={`text-base font-bold ${tx.type === "send" ? "text-destructive" : "text-secondary"}`}>
                    {tx.amount > 0 ? "+" : ""}
                    {formatPi(Math.abs(tx.amount))}
                  </div>
                  <div className="text-xs text-muted-foreground">{formatUsd(Math.abs(tx.amountUsd))}</div>
                </div>
              </div>
            ))}
          </Card>
        )}
      </div>

      <Dialog open={showPiPaymentDialog} onOpenChange={setShowPiPaymentDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{language === "ar" ? "الدفع بواسطة Pi" : "Pay with Pi"}</DialogTitle>
            <DialogDescription>
              {language === "ar"
                ? "أدخل تفاصيل الدفع. سيتم معالجة الدفع عبر Pi SDK v2.0"
                : "Enter payment details. Payment will be processed via Pi SDK v2.0"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>{language === "ar" ? "المبلغ (π)" : "Amount (π)"}</Label>
              <Input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={piPaymentAmount}
                onChange={(e) => setPiPaymentAmount(e.target.value)}
              />
              {piPaymentAmount && (
                <p className="text-xs text-muted-foreground mt-1">
                  ≈ {formatUsd(Number.parseFloat(piPaymentAmount) * 3.0)}
                </p>
              )}
            </div>

            <div>
              <Label>{language === "ar" ? "الوصف" : "Memo"}</Label>
              <Textarea
                placeholder={language === "ar" ? "وصف الدفع..." : "Payment description..."}
                value={piPaymentMemo}
                onChange={(e) => setPiPaymentMemo(e.target.value)}
              />
            </div>

            <Card className="p-4 bg-accent/5 border-accent/20">
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium mb-1">{language === "ar" ? "دفع آمن" : "Secure Payment"}</p>
                  <p className="text-muted-foreground text-xs">
                    {language === "ar"
                      ? "سيتم معالجة الدفع عبر Pi Network SDK v2.0 مع التحقق من الخادم"
                      : "Payment will be processed via Pi Network SDK v2.0 with server verification"}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPiPaymentDialog(false)}>
              {language === "ar" ? "إلغاء" : "Cancel"}
            </Button>
            <PayWithPiButton
              amount={Number.parseFloat(piPaymentAmount) || 0}
              memo={piPaymentMemo || "Omni ID Payment"}
              metadata={{
                source: "wallet",
                description: piPaymentMemo,
              }}
              onSuccess={handlePiPaymentSuccess}
              disabled={!piPaymentAmount || Number.parseFloat(piPaymentAmount) <= 0}
            />
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showSendDialog} onOpenChange={setShowSendDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{language === "ar" ? "إرسال Pi" : "Send Pi"}</DialogTitle>
            <DialogDescription>
              {language === "ar"
                ? "أدخل تفاصيل الدفع. سيتم طلب رمز التحقق."
                : "Enter payment details. Verification code will be required."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>{language === "ar" ? "المستلم" : "Recipient"}</Label>
              <Input
                placeholder={language === "ar" ? "عنوان المحفظة أو الاسم" : "Wallet address or name"}
                value={sendForm.recipient}
                onChange={(e) => setSendForm({ ...sendForm, recipient: e.target.value })}
              />
            </div>

            <div>
              <Label>{language === "ar" ? "المبلغ (π)" : "Amount (π)"}</Label>
              <Input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={sendForm.amount}
                onChange={(e) => setSendForm({ ...sendForm, amount: e.target.value })}
              />
              {sendForm.amount && (
                <p className="text-xs text-muted-foreground mt-1">
                  ≈ {formatUsd(Number.parseFloat(sendForm.amount) * 3.0)}
                </p>
              )}
            </div>

            <div>
              <Label>{language === "ar" ? "الوصف (اختياري)" : "Description (optional)"}</Label>
              <Textarea
                placeholder={language === "ar" ? "ملاحظة..." : "Note..."}
                value={sendForm.description}
                onChange={(e) => setSendForm({ ...sendForm, description: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSendDialog(false)} disabled={isProcessing}>
              {language === "ar" ? "إلغاء" : "Cancel"}
            </Button>
            <Button onClick={initiateSendWith2FA} disabled={isProcessing}>
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {language === "ar" ? "جاري المعالجة..." : "Processing..."}
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  {language === "ar" ? "إرسال" : "Send"}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showReceiveDialog} onOpenChange={setShowReceiveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{language === "ar" ? "استقبال Pi" : "Receive Pi"}</DialogTitle>
            <DialogDescription>
              {language === "ar" ? "شارك عنوان محفظتك لاستقبال الدفع" : "Share your wallet address to receive payment"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="bg-muted p-8 rounded-xl flex items-center justify-center">
              <QrCode className="h-32 w-32 text-muted-foreground" />
            </div>

            <div>
              <Label>{language === "ar" ? "عنوان المحفظة" : "Wallet Address"}</Label>
              <div className="flex gap-2">
                <Input value={user?.piId || ""} readOnly className="font-mono" />
                <Button
                  variant="outline"
                  onClick={() => {
                    navigator.clipboard.writeText(user?.piId || "")
                    toast({
                      title: language === "ar" ? "تم النسخ" : "Copied",
                      description: language === "ar" ? "تم نسخ العنوان" : "Address copied to clipboard",
                    })
                  }}
                >
                  {language === "ar" ? "نسخ" : "Copy"}
                </Button>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={() => setShowReceiveDialog(false)}>{language === "ar" ? "إغلاق" : "Close"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showOKXDialog} onOpenChange={setShowOKXDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{language === "ar" ? "التحويل من OKX" : "Transfer from OKX"}</DialogTitle>
            <DialogDescription>
              {language === "ar"
                ? "أدخل المبلغ المراد تحويله من OKX إلى محفظة Pi"
                : "Enter amount to transfer from OKX to Pi wallet"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>{language === "ar" ? "المبلغ (π)" : "Amount (π)"}</Label>
              <Input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={okxAmount}
                onChange={(e) => setOkxAmount(e.target.value)}
              />
              {okxAmount && (
                <p className="text-xs text-muted-foreground mt-1">≈ {formatUsd(Number.parseFloat(okxAmount) * 3.0)}</p>
              )}
            </div>

            <Card className="p-4 bg-accent/5 border-accent/20">
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium mb-1">{language === "ar" ? "تحويل آمن" : "Secure Transfer"}</p>
                  <p className="text-muted-foreground text-xs">
                    {language === "ar"
                      ? "سيتم التحقق من التحويل عبر رمز التحقق الثنائي"
                      : "Transfer will be verified with 2FA code"}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOKXDialog(false)} disabled={isProcessing}>
              {language === "ar" ? "إلغاء" : "Cancel"}
            </Button>
            <Button onClick={initiateOKXWith2FA} disabled={isProcessing}>
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {language === "ar" ? "جاري المعالجة..." : "Processing..."}
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  {language === "ar" ? "تحويل" : "Transfer"}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={show2FADialog} onOpenChange={setShow2FADialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{language === "ar" ? "التحقق الثنائي" : "Two-Factor Verification"}</DialogTitle>
            <DialogDescription>
              {language === "ar" ? "أدخل رمز التحقق المرسل إليك" : "Enter the verification code sent to you"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Card className="p-4 bg-secondary/5 border-secondary/20">
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-secondary" />
                <div className="text-sm">
                  <p className="font-medium">
                    {language === "ar" ? "رمز التحقق:" : "Verification Code:"} {generatedCode}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {language === "ar"
                      ? "(في الإنتاج، سيتم إرساله عبر الرسائل القصيرة)"
                      : "(In production, sent via SMS)"}
                  </p>
                </div>
              </div>
            </Card>

            <div>
              <Label>{language === "ar" ? "رمز التحقق" : "Verification Code"}</Label>
              <Input
                type="text"
                placeholder="000000"
                maxLength={6}
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                className="text-center text-2xl tracking-widest font-mono"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShow2FADialog(false)
                setVerificationCode("")
                setPendingAction(null)
              }}
            >
              {language === "ar" ? "إلغاء" : "Cancel"}
            </Button>
            <Button onClick={handleVerify2FA} disabled={verificationCode.length !== 6}>
              <CheckCircle2 className="h-4 w-4 mr-2" />
              {language === "ar" ? "تحقق" : "Verify"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
