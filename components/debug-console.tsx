"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { debugLogger } from "@/lib/debug-logger"
import { useLanguage } from "@/components/language-provider"
import { Bug, Trash2, X } from "lucide-react"

interface DebugConsoleProps {
  isOpen: boolean
  onClose: () => void
}

export function DebugConsole({ isOpen, onClose }: DebugConsoleProps) {
  const { language } = useLanguage()
  const [logs, setLogs] = useState(debugLogger.getLogs())

  useEffect(() => {
    const unsubscribe = debugLogger.subscribe((newLogs) => {
      setLogs(newLogs)
    })

    return unsubscribe
  }, [])

  const getLevelColor = (level: string) => {
    switch (level) {
      case "error":
        return "destructive"
      case "warn":
        return "warning"
      case "debug":
        return "secondary"
      default:
        return "default"
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString(language === "ar" ? "ar-SA" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      fractionalSecondDigits: 3,
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bug className="h-5 w-5 text-primary" />
              {language === "ar" ? "وحدة تصحيح الأخطاء" : "Debug Console"}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => debugLogger.clearLogs()}>
                <Trash2 className="h-4 w-4 mr-1" />
                {language === "ar" ? "مسح" : "Clear"}
              </Button>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="h-[60vh] pr-4">
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <Bug className="h-12 w-12 mb-4 opacity-50" />
              <p>{language === "ar" ? "لا توجد سجلات بعد" : "No logs yet"}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {logs.map((log, index) => (
                <div key={index} className="border rounded-lg p-3 bg-muted/50 hover:bg-muted transition-colors">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={getLevelColor(log.level)} className="text-xs">
                        {log.level.toUpperCase()}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {log.category}
                      </Badge>
                    </div>
                    <span className="text-xs text-muted-foreground font-mono">{formatTimestamp(log.timestamp)}</span>
                  </div>
                  <p className="text-sm font-medium mb-1">{log.message}</p>
                  {log.data && (
                    <pre className="text-xs bg-background rounded p-2 overflow-x-auto mt-2 border">
                      {JSON.stringify(log.data, null, 2)}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        <div className="flex items-center justify-between pt-4 border-t">
          <p className="text-xs text-muted-foreground">
            {language === "ar" ? `${logs.length} سجل` : `${logs.length} log(s)`}
          </p>
          <p className="text-xs text-muted-foreground">
            {language === "ar"
              ? "يتم حفظ السجلات تلقائياً لمدة 30 ثانية بعد كل عملية"
              : "Logs are automatically saved for 30 seconds after each operation"}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
