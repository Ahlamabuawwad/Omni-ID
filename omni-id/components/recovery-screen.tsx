"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertTriangle, RefreshCw, Download, Upload, Trash2, Shield } from "lucide-react"
import { clearAllAppData, exportUserData, importUserData, type RecoveryReport } from "@/lib/recovery"
import { performSafeRecovery } from "@/lib/safe-recovery"
import { useToast } from "@/components/ui/use-toast"

interface RecoveryScreenProps {
  report: RecoveryReport
  onRecovered: () => void
}

export function RecoveryScreen({ report, onRecovered }: RecoveryScreenProps) {
  const [isClearing, setIsClearing] = useState(false)
  const [isRecovering, setIsRecovering] = useState(false)
  const { toast } = useToast()

  const handleSafeRecovery = async () => {
    setIsRecovering(true)
    toast({
      title: "Starting Safe Recovery",
      description: "Attempting to recover the app safely...",
    })

    try {
      const result = await performSafeRecovery()
      console.log("[v0] Recovery result:", result)

      if (result.success) {
        toast({
          title: "Recovery Successful",
          description: result.message,
        })
        setTimeout(() => {
          onRecovered()
        }, 1000)
      } else {
        toast({
          title: "Recovery In Progress",
          description: "Page will reload shortly...",
        })
      }
    } catch (error) {
      console.error("[v0] Recovery error:", error)
      toast({
        title: "Recovery Failed",
        description: "Will attempt full reload...",
        variant: "destructive",
      })
      setTimeout(() => {
        window.location.reload()
      }, 2000)
    } finally {
      setIsRecovering(false)
    }
  }

  const handleClearAndReload = () => {
    setIsClearing(true)
    clearAllAppData()
    toast({
      title: "Data Cleared",
      description: "All app data has been cleared. Reloading...",
    })
    setTimeout(() => {
      window.location.reload()
    }, 1000)
  }

  const handleExportData = () => {
    const data = exportUserData()
    if (data) {
      const blob = new Blob([data], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `omni-id-backup-${Date.now()}.json`
      a.click()
      URL.revokeObjectURL(url)
      toast({
        title: "Data Exported",
        description: "Your data has been downloaded as a backup file.",
      })
    } else {
      toast({
        title: "Export Failed",
        description: "Could not export data.",
        variant: "destructive",
      })
    }
  }

  const handleImportData = () => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = ".json"
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (event) => {
          const result = importUserData(event.target?.result as string)
          if (result.success) {
            toast({
              title: "Import Successful",
              description: result.message,
            })
            setTimeout(() => {
              window.location.reload()
            }, 1000)
          } else {
            toast({
              title: "Import Failed",
              description: result.message,
              variant: "destructive",
            })
          }
        }
        reader.readAsText(file)
      }
    }
    input.click()
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-destructive/10 via-background to-background p-4">
      <Card className="p-6 max-w-lg w-full space-y-6">
        <div className="flex justify-center">
          <div className="h-20 w-20 rounded-full bg-destructive/10 flex items-center justify-center">
            <AlertTriangle className="h-10 w-10 text-destructive" />
          </div>
        </div>

        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold">Data Recovery Required</h2>
          <p className="text-muted-foreground">
            We detected corrupted data in your app storage. This can happen due to browser issues or incomplete updates.
          </p>
        </div>

        {report.issues.length > 0 && (
          <div className="bg-muted p-4 rounded-lg space-y-2">
            <h3 className="font-semibold text-sm">Issues Found:</h3>
            <ul className="text-xs space-y-1 text-muted-foreground">
              {report.issues.map((issue, index) => (
                <li key={index}>• {issue}</li>
              ))}
            </ul>
          </div>
        )}

        {report.recovered && (
          <div className="bg-green-500/10 border border-green-500/20 p-4 rounded-lg">
            <p className="text-sm text-green-700 dark:text-green-400">
              ✓ Corrupted data has been automatically removed. You may need to log in again.
            </p>
          </div>
        )}

        <div className="space-y-3">
          <Button onClick={handleSafeRecovery} className="w-full gap-2" size="lg" disabled={isRecovering}>
            <Shield className="h-4 w-4" />
            {isRecovering ? "Recovering..." : "Safe Recovery"}
          </Button>

          <Button onClick={onRecovered} variant="outline" className="w-full gap-2 bg-transparent" size="lg">
            <RefreshCw className="h-4 w-4" />
            Continue to App
          </Button>

          <div className="grid grid-cols-2 gap-2">
            <Button onClick={handleExportData} variant="outline" className="gap-2 bg-transparent" size="sm">
              <Download className="h-4 w-4" />
              Export Data
            </Button>
            <Button onClick={handleImportData} variant="outline" className="gap-2 bg-transparent" size="sm">
              <Upload className="h-4 w-4" />
              Import Data
            </Button>
          </div>

          <Button
            onClick={handleClearAndReload}
            variant="destructive"
            className="w-full gap-2"
            size="sm"
            disabled={isClearing}
          >
            <Trash2 className="h-4 w-4" />
            {isClearing ? "Clearing..." : "Clear All Data & Reload"}
          </Button>
        </div>

        <p className="text-xs text-center text-muted-foreground">
          If problems persist, try clearing your browser cache or contact support.
        </p>
      </Card>
    </div>
  )
}
