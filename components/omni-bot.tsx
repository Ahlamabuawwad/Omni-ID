"use client"

import { useState } from "react"
import { MessageCircle, X, Send, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/components/language-provider"

export function OmniBot() {
  const [isOpen, setIsOpen] = useState(false)
  const [message, setMessage] = useState("")
  const { language } = useLanguage()

  const quickReplies = [
    language === "ar" ? "كيف أنشئ هوية؟" : "How do I create an identity?",
    language === "ar" ? "ما هو DID؟" : "What is a DID?",
    language === "ar" ? "كيف أربط روبوت؟" : "How to link a robot?",
  ]

  return (
    <>
      <Button
        size="icon"
        className="fixed bottom-20 right-4 z-40 h-16 w-16 rounded-full shadow-2xl bg-gradient-to-br from-primary via-secondary to-accent hover:scale-110 transition-all animate-pulse-slow"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="h-7 w-7" /> : <MessageCircle className="h-7 w-7" />}
      </Button>

      {isOpen && (
        <Card className="fixed bottom-40 right-4 z-40 w-80 max-w-[calc(100vw-2rem)] shadow-2xl border-2 border-primary/20">
          <div className="p-5 border-b border-border bg-gradient-to-r from-primary via-secondary to-accent text-white">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="h-5 w-5" />
              <h3 className="font-bold text-lg">OmniBot</h3>
            </div>
            <p className="text-sm opacity-90">
              {language === "ar" ? "مساعدك الذكي لـ Omni ID" : "Your AI assistant for Omni ID"}
            </p>
          </div>

          <div className="h-72 p-4 overflow-y-auto space-y-4">
            <div className="flex gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex-shrink-0 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div className="bg-muted rounded-xl p-3 max-w-[80%]">
                <p className="text-sm">
                  {language === "ar"
                    ? "مرحباً! أنا OmniBot — مساعدك الذكي لـ Omni ID. كيف يمكنني مساعدتك اليوم؟"
                    : "Hello! I'm OmniBot — your AI assistant for Omni ID. How can I help you today?"}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-muted-foreground px-1">
                {language === "ar" ? "اقتراحات سريعة:" : "Quick suggestions:"}
              </p>
              {quickReplies.map((reply, index) => (
                <button
                  key={index}
                  className="w-full text-left p-3 rounded-xl bg-primary/5 hover:bg-primary/10 border border-primary/20 text-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
                  onClick={() => setMessage(reply)}
                >
                  {reply}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 border-t border-border bg-muted/30">
            <div className="flex gap-2">
              <Input
                placeholder={language === "ar" ? "اكتب رسالتك..." : "Type your message..."}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="flex-1"
              />
              <Button size="icon" className="flex-shrink-0 bg-gradient-to-r from-primary to-secondary">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      )}
    </>
  )
}
