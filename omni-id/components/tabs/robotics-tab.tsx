"use client"

import { useState, useEffect } from "react"
import { Bot, AlertCircle, CheckCircle, Plus, Zap, Wifi, WifiOff, Battery, Clock, Shield, Sparkles } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/components/language-provider"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/components/auth-provider"
import { toast } from "sonner"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Robot {
  id: string
  name: string
  model: string
  serialNumber: string
  digitalIdKey: string
  status: "online" | "offline" | "maintenance"
  battery: number
  location: string
  lastActive: string
  aiType: string
  piWallet?: string
  ownerId: string
  registeredAt: string
}

export function RoboticsTab() {
  const { language, t } = useLanguage()
  const { user } = useAuth()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState(false)
  const [robots, setRobots] = useState<Robot[]>([])
  const [selectedRobot, setSelectedRobot] = useState<Robot | null>(null)

  const [formData, setFormData] = useState({
    name: "",
    model: "",
    serialNumber: "",
    digitalIdKey: "",
    aiType: "",
    piWallet: "",
    location: "",
  })

  useEffect(() => {
    if (user) {
      const stored = localStorage.getItem(`omni_robots_${user.id}`)
      if (stored) {
        setRobots(JSON.parse(stored))
      }
    }
  }, [user])

  useEffect(() => {
    if (user && robots.length > 0) {
      localStorage.setItem(`omni_robots_${user.id}`, JSON.stringify(robots))
    }
  }, [robots, user])

  const handleRegisterRobot = () => {
    if (!formData.name || !formData.model || !formData.serialNumber || !formData.digitalIdKey) {
      toast.error(language === "ar" ? "خطأ" : "Error", {
        description: language === "ar" ? "يرجى ملء جميع الحقول المطلوبة" : "Please fill all required fields",
      })
      return
    }

    const newRobot: Robot = {
      id: `robot_${Date.now()}`,
      name: formData.name,
      model: formData.model,
      serialNumber: formData.serialNumber,
      digitalIdKey: formData.digitalIdKey,
      status: "online",
      battery: Math.floor(Math.random() * 40) + 60, // Random battery 60-100%
      location: formData.location || "Unknown",
      lastActive: new Date().toISOString(),
      aiType: formData.aiType || "Standard AI",
      piWallet: formData.piWallet,
      ownerId: user?.id || "",
      registeredAt: new Date().toISOString(),
    }

    setRobots([...robots, newRobot])
    setIsDialogOpen(false)
    setFormData({
      name: "",
      model: "",
      serialNumber: "",
      digitalIdKey: "",
      aiType: "",
      piWallet: "",
      location: "",
    })

    toast.success(language === "ar" ? "تم بنجاح" : "Success", {
      description: language === "ar" ? "تم تسجيل الروبوت بنجاح" : "Robot registered successfully",
    })
  }

  const stats = {
    total: robots.length,
    online: robots.filter((r) => r.status === "online").length,
    offline: robots.filter((r) => r.status === "offline").length,
    maintenance: robots.filter((r) => r.status === "maintenance").length,
    avgBattery: robots.length > 0 ? Math.round(robots.reduce((sum, r) => sum + r.battery, 0) / robots.length) : 0,
  }

  const formatLastActive = (isoString: string) => {
    const date = new Date(isoString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)

    if (diffMins < 1) return language === "ar" ? "الآن" : "Now"
    if (diffMins < 60) return language === "ar" ? `منذ ${diffMins} دقيقة` : `${diffMins}m ago`
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return language === "ar" ? `منذ ${diffHours} ساعة` : `${diffHours}h ago`
    const diffDays = Math.floor(diffHours / 24)
    return language === "ar" ? `منذ ${diffDays} يوم` : `${diffDays}d ago`
  }

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            {language === "ar" ? "Omni ID Robotics" : "Omni ID Robotics"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {language === "ar"
              ? "إدارة والتحقق من أسطول الروبوتات الخاص بك بشكل آمن"
              : "Manage and verify your robot fleet securely"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            className="gap-2 bg-transparent"
            onClick={() => setIsAiAssistantOpen(true)}
          >
            <Sparkles className="h-4 w-4" />
            {language === "ar" ? "المساعد الذكي" : "AI Assistant"}
          </Button>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-2 bg-accent hover:bg-accent/90">
                <Plus className="h-4 w-4" />
                {language === "ar" ? "تسجيل روبوت" : "Register Robot"}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-xl">
                  {language === "ar" ? "تسجيل روبوت جديد" : "Register New Robot"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="robotName" className="text-sm font-medium">
                    {language === "ar" ? "اسم الروبوت *" : "Robot Name *"}
                  </Label>
                  <Input
                    id="robotName"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={language === "ar" ? "مثال: Delivery Drone Alpha" : "e.g., Delivery Drone Alpha"}
                    className="rounded-xl"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="model" className="text-sm font-medium">
                    {language === "ar" ? "الموديل *" : "Model *"}
                  </Label>
                  <Select value={formData.model} onValueChange={(value) => setFormData({ ...formData, model: value })}>
                    <SelectTrigger className="rounded-xl">
                      <SelectValue placeholder={language === "ar" ? "اختر الموديل" : "Select model"} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="drone-x1">Drone X1</SelectItem>
                      <SelectItem value="assistant-bot-v2">Assistant Bot v2</SelectItem>
                      <SelectItem value="security-bot-pro">Security Bot Pro</SelectItem>
                      <SelectItem value="cleaning-robot-s3">Cleaning Robot S3</SelectItem>
                      <SelectItem value="delivery-bot-ultra">Delivery Bot Ultra</SelectItem>
                      <SelectItem value="custom">Custom Model</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="serialNo" className="text-sm font-medium">
                    {language === "ar" ? "الرقم التسلسلي *" : "Serial Number *"}
                  </Label>
                  <Input
                    id="serialNo"
                    value={formData.serialNumber}
                    onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                    placeholder={language === "ar" ? "مثال: SN-2024-001" : "e.g., SN-2024-001"}
                    className="rounded-xl font-mono"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="digitalId" className="text-sm font-medium">
                    {language === "ar" ? "مفتاح الهوية الرقمية (DID) *" : "Digital ID Key (DID) *"}
                  </Label>
                  <Input
                    id="digitalId"
                    value={formData.digitalIdKey}
                    onChange={(e) => setFormData({ ...formData, digitalIdKey: e.target.value })}
                    placeholder="did:omni:robot:..."
                    className="rounded-xl font-mono text-xs"
                  />
                  <p className="text-xs text-muted-foreground">
                    {language === "ar" ? "معرف فريد لامركزي للروبوت" : "Unique decentralized identifier for the robot"}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="aiType" className="text-sm font-medium">
                    {language === "ar" ? "نوع الذكاء الاصطناعي" : "AI Type"}
                  </Label>
                  <Input
                    id="aiType"
                    value={formData.aiType}
                    onChange={(e) => setFormData({ ...formData, aiType: e.target.value })}
                    placeholder={
                      language === "ar" ? "مثال: Autonomous Navigation AI" : "e.g., Autonomous Navigation AI"
                    }
                    className="rounded-xl"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location" className="text-sm font-medium">
                    {language === "ar" ? "الموقع" : "Location"}
                  </Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder={language === "ar" ? "مثال: المستودع A" : "e.g., Warehouse A"}
                    className="rounded-xl"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="piWallet" className="text-sm font-medium">
                    {language === "ar" ? "محفظة Pi المرتبطة" : "Linked Pi Wallet"}
                  </Label>
                  <Input
                    id="piWallet"
                    value={formData.piWallet}
                    onChange={(e) => setFormData({ ...formData, piWallet: e.target.value })}
                    placeholder={language === "ar" ? "عنوان المحفظة (اختياري)" : "Wallet address (optional)"}
                    className="rounded-xl font-mono text-xs"
                  />
                </div>

                <Button
                  className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 rounded-xl"
                  onClick={handleRegisterRobot}
                >
                  <Shield className="h-4 w-4 mr-2" />
                  {language === "ar" ? "تسجيل الروبوت" : "Register Robot"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card className="p-4 text-center bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20 hover:shadow-lg transition-all">
          <div className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            {stats.total}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {language === "ar" ? "إجمالي الروبوتات" : "Total Robots"}
          </div>
        </Card>

        <Card className="p-4 text-center bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20 hover:shadow-lg transition-all">
          <div className="flex items-center justify-center gap-1 mb-1">
            <Wifi className="h-4 w-4 text-secondary" />
            <div className="text-3xl font-bold text-secondary">{stats.online}</div>
          </div>
          <div className="text-xs text-muted-foreground">{language === "ar" ? "متصل" : "Online"}</div>
        </Card>

        <Card className="p-4 text-center bg-gradient-to-br from-destructive/10 to-destructive/5 border-destructive/20 hover:shadow-lg transition-all">
          <div className="flex items-center justify-center gap-1 mb-1">
            <WifiOff className="h-4 w-4 text-destructive" />
            <div className="text-3xl font-bold text-destructive">{stats.offline}</div>
          </div>
          <div className="text-xs text-muted-foreground">{language === "ar" ? "غير متصل" : "Offline"}</div>
        </Card>

        <Card className="p-4 text-center bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20 hover:shadow-lg transition-all">
          <div className="flex items-center justify-center gap-1 mb-1">
            <Zap className="h-4 w-4 text-accent" />
            <div className="text-3xl font-bold text-accent">{stats.maintenance}</div>
          </div>
          <div className="text-xs text-muted-foreground">{language === "ar" ? "صيانة" : "Maintenance"}</div>
        </Card>

        <Card className="p-4 text-center bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/20 hover:shadow-lg transition-all">
          <div className="flex items-center justify-center gap-1 mb-1">
            <Battery className="h-4 w-4 text-primary" />
            <div className="text-3xl font-bold text-primary">{stats.avgBattery}%</div>
          </div>
          <div className="text-xs text-muted-foreground">{language === "ar" ? "متوسط البطارية" : "Avg Battery"}</div>
        </Card>
      </div>

      <div className="space-y-3">
        {robots.length === 0 ? (
          <Card className="p-12 text-center">
            <Bot className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">
              {language === "ar" ? "لا توجد روبوتات مسجلة" : "No Robots Registered"}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {language === "ar"
                ? "ابدأ بتسجيل روبوتك الأول للانضمام إلى نظام Omni ID"
                : "Start by registering your first robot to join the Omni ID ecosystem"}
            </p>
            <Button onClick={() => setIsDialogOpen(true)} className="bg-gradient-to-r from-primary to-secondary">
              <Plus className="h-4 w-4 mr-2" />
              {language === "ar" ? "تسجيل روبوت" : "Register Robot"}
            </Button>
          </Card>
        ) : (
          robots.map((robot) => (
            <Card
              key={robot.id}
              className="p-4 cursor-pointer hover:shadow-xl transition-all hover:scale-[1.01] active:scale-[0.99] border-2 hover:border-primary/30"
              onClick={() => setSelectedRobot(robot)}
            >
              <div className="flex items-start gap-4">
                {/* Robot Icon with Status Indicator */}
                <div className="relative">
                  <div
                    className={`h-16 w-16 rounded-2xl bg-gradient-to-br ${
                      robot.status === "online"
                        ? "from-secondary to-secondary/70 shadow-lg shadow-secondary/50"
                        : robot.status === "maintenance"
                          ? "from-accent to-accent/70 shadow-lg shadow-accent/50"
                          : "from-muted to-muted/70"
                    } flex items-center justify-center text-white flex-shrink-0 transition-all`}
                  >
                    <Bot className="h-8 w-8" />
                  </div>
                  {/* Status Pulse Animation */}
                  {robot.status === "online" && (
                    <div className="absolute -top-1 -right-1">
                      <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-secondary"></span>
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  {/* Robot Name and Status */}
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-base truncate">{robot.name}</h3>
                    {robot.status === "online" ? (
                      <CheckCircle className="h-4 w-4 text-secondary flex-shrink-0" />
                    ) : robot.status === "maintenance" ? (
                      <Zap className="h-4 w-4 text-accent flex-shrink-0" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-destructive flex-shrink-0" />
                    )}
                  </div>

                  {/* Model and Serial */}
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className="text-xs font-mono">
                      {robot.model}
                    </Badge>
                    <span className="text-xs text-muted-foreground font-mono">{robot.serialNumber}</span>
                  </div>

                  {/* Status Badge and Location */}
                  <div className="flex items-center gap-2 mb-3">
                    <Badge
                      variant={robot.status === "online" ? "default" : "secondary"}
                      className={`${
                        robot.status === "online" ? "bg-secondary" : robot.status === "maintenance" ? "bg-accent" : ""
                      }`}
                    >
                      {robot.status === "online"
                        ? language === "ar"
                          ? "متصل"
                          : "Online"
                        : robot.status === "maintenance"
                          ? language === "ar"
                            ? "صيانة"
                            : "Maintenance"
                          : language === "ar"
                            ? "غير متصل"
                            : "Offline"}
                    </Badge>
                    <span className="text-xs text-muted-foreground truncate">{robot.location}</span>
                  </div>

                  {/* Battery Level */}
                  <div className="flex items-center gap-2 mb-2">
                    <Battery
                      className={`h-3 w-3 ${
                        robot.battery > 50 ? "text-secondary" : robot.battery > 20 ? "text-accent" : "text-destructive"
                      }`}
                    />
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          robot.battery > 50 ? "bg-secondary" : robot.battery > 20 ? "bg-accent" : "bg-destructive"
                        }`}
                        style={{ width: `${robot.battery}%` }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground font-medium w-10 text-right">{robot.battery}%</span>
                  </div>

                  {/* Last Active */}
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>
                      {language === "ar" ? "آخر نشاط: " : "Last active: "}
                      {formatLastActive(robot.lastActive)}
                    </span>
                  </div>

                  {/* DID Badge */}
                  <div className="mt-2 flex items-center gap-1">
                    <Shield className="h-3 w-3 text-primary" />
                    <span className="text-xs font-mono text-muted-foreground truncate">{robot.digitalIdKey}</span>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      <Dialog open={isAiAssistantOpen} onOpenChange={setIsAiAssistantOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent" />
              {language === "ar" ? "مساعد الروبوتات الذكي" : "Robotics AI Assistant"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-4 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-xl">
              <p className="text-sm">
                {language === "ar"
                  ? "مرحباً! أنا مساعدك الذكي لإعداد وإدارة الروبوتات. يمكنني مساعدتك في:"
                  : "Hello! I'm your AI assistant for robot setup and management. I can help you with:"}
              </p>
            </div>

            <div className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start text-left h-auto py-3 px-4 rounded-xl hover:bg-primary/5 bg-transparent"
                onClick={() => {
                  setIsAiAssistantOpen(false)
                  setIsDialogOpen(true)
                }}
              >
                <div>
                  <div className="font-semibold text-sm mb-1">
                    {language === "ar" ? "تسجيل روبوت جديد" : "Register a new robot"}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {language === "ar"
                      ? "سأساعدك في إعداد هوية رقمية لروبوتك"
                      : "I'll help you set up a digital identity for your robot"}
                  </div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start text-left h-auto py-3 px-4 rounded-xl hover:bg-primary/5 bg-transparent"
                onClick={() => {
                  toast.info(language === "ar" ? "قريباً" : "Coming Soon", {
                    description:
                      language === "ar" ? "ربط المحفظة سيكون متاحاً قريباً" : "Wallet linking will be available soon",
                  })
                }}
              >
                <div>
                  <div className="font-semibold text-sm mb-1">
                    {language === "ar" ? "ربط محفظة Pi" : "Link Pi Wallet"}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {language === "ar"
                      ? "ربط محفظة Pi بروبوتك للمدفوعات الآلية"
                      : "Connect Pi wallet to your robot for automated payments"}
                  </div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start text-left h-auto py-3 px-4 rounded-xl hover:bg-primary/5 bg-transparent"
                onClick={() => {
                  toast.info(language === "ar" ? "قريباً" : "Coming Soon", {
                    description:
                      language === "ar"
                        ? "التشخيص الذكي سيكون متاحاً قريباً"
                        : "Smart diagnostics will be available soon",
                  })
                }}
              >
                <div>
                  <div className="font-semibold text-sm mb-1">
                    {language === "ar" ? "تشخيص المشاكل" : "Troubleshoot issues"}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {language === "ar"
                      ? "تحليل ذكي لحالة الروبوت وحل المشاكل"
                      : "Smart analysis of robot status and problem solving"}
                  </div>
                </div>
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start text-left h-auto py-3 px-4 rounded-xl hover:bg-primary/5 bg-transparent"
                onClick={() => {
                  toast.info(language === "ar" ? "قريباً" : "Coming Soon", {
                    description:
                      language === "ar"
                        ? "تحسين الأداء سيكون متاحاً قريباً"
                        : "Performance optimization will be available soon",
                  })
                }}
              >
                <div>
                  <div className="font-semibold text-sm mb-1">
                    {language === "ar" ? "تحسين الأداء" : "Optimize performance"}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {language === "ar"
                      ? "نصائح لتحسين كفاءة وأداء الروبوت"
                      : "Tips to improve robot efficiency and performance"}
                  </div>
                </div>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {selectedRobot && (
        <Dialog open={!!selectedRobot} onOpenChange={() => setSelectedRobot(null)}>
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Bot className="h-5 w-5" />
                {selectedRobot.name}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {/* Status Card */}
              <Card
                className={`p-4 bg-gradient-to-br ${
                  selectedRobot.status === "online"
                    ? "from-secondary/20 to-secondary/5"
                    : selectedRobot.status === "maintenance"
                      ? "from-accent/20 to-accent/5"
                      : "from-muted/20 to-muted/5"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">{language === "ar" ? "الحالة" : "Status"}</span>
                  <Badge
                    className={
                      selectedRobot.status === "online"
                        ? "bg-secondary"
                        : selectedRobot.status === "maintenance"
                          ? "bg-accent"
                          : ""
                    }
                  >
                    {selectedRobot.status === "online"
                      ? language === "ar"
                        ? "متصل"
                        : "Online"
                      : selectedRobot.status === "maintenance"
                        ? language === "ar"
                          ? "صيانة"
                          : "Maintenance"
                        : language === "ar"
                          ? "غير متصل"
                          : "Offline"}
                  </Badge>
                </div>
                <div className="text-2xl font-bold">{selectedRobot.battery}%</div>
                <div className="text-xs text-muted-foreground">
                  {language === "ar" ? "مستوى البطارية" : "Battery Level"}
                </div>
              </Card>

              {/* Details */}
              <div className="space-y-3">
                <div>
                  <Label className="text-xs text-muted-foreground">{language === "ar" ? "الموديل" : "Model"}</Label>
                  <p className="font-medium">{selectedRobot.model}</p>
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">
                    {language === "ar" ? "الرقم التسلسلي" : "Serial Number"}
                  </Label>
                  <p className="font-mono text-sm">{selectedRobot.serialNumber}</p>
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">
                    {language === "ar" ? "الهوية الرقمية (DID)" : "Digital ID (DID)"}
                  </Label>
                  <p className="font-mono text-xs break-all bg-muted p-2 rounded-lg">{selectedRobot.digitalIdKey}</p>
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">
                    {language === "ar" ? "نوع الذكاء الاصطناعي" : "AI Type"}
                  </Label>
                  <p className="font-medium">{selectedRobot.aiType}</p>
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">{language === "ar" ? "الموقع" : "Location"}</Label>
                  <p className="font-medium">{selectedRobot.location}</p>
                </div>

                {selectedRobot.piWallet && (
                  <div>
                    <Label className="text-xs text-muted-foreground">
                      {language === "ar" ? "محفظة Pi" : "Pi Wallet"}
                    </Label>
                    <p className="font-mono text-xs break-all bg-muted p-2 rounded-lg">{selectedRobot.piWallet}</p>
                  </div>
                )}

                <div>
                  <Label className="text-xs text-muted-foreground">
                    {language === "ar" ? "تاريخ التسجيل" : "Registered At"}
                  </Label>
                  <p className="text-sm">
                    {new Date(selectedRobot.registeredAt).toLocaleDateString(language === "ar" ? "ar-SA" : "en-US")}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  className="flex-1 bg-transparent"
                  onClick={() => {
                    toast.info(language === "ar" ? "قريباً" : "Coming Soon", {
                      description:
                        language === "ar" ? "التحكم عن بعد سيكون متاحاً قريباً" : "Remote control will be available soon",
                    })
                  }}
                >
                  {language === "ar" ? "التحكم" : "Control"}
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 bg-transparent"
                  onClick={() => {
                    toast.info(language === "ar" ? "قريباً" : "Coming Soon", {
                      description: language === "ar" ? "التحديثات ستكون متاحة قريباً" : "Updates will be available soon",
                    })
                  }}
                >
                  {language === "ar" ? "تحديث" : "Update"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
