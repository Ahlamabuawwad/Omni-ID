type LogLevel = "info" | "warn" | "error" | "debug"

interface LogEntry {
  timestamp: string
  level: LogLevel
  category: string
  message: string
  data?: any
}

class DebugLogger {
  private logs: LogEntry[] = []
  private maxLogs = 100
  private enabled = false
  private listeners: ((logs: LogEntry[]) => void)[] = []

  constructor() {
    // Check if developer mode is enabled in localStorage
    if (typeof window !== "undefined") {
      const devMode = localStorage.getItem("omni_developer_mode")
      this.enabled = devMode === "true"
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled
    if (typeof window !== "undefined") {
      localStorage.setItem("omni_developer_mode", enabled.toString())
    }
    if (enabled) {
      this.log("info", "Debug", "Developer mode enabled")
    }
  }

  isEnabled() {
    return this.enabled
  }

  log(level: LogLevel, category: string, message: string, data?: any) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      category,
      message,
      data,
    }

    this.logs.push(entry)
    if (this.logs.length > this.maxLogs) {
      this.logs.shift()
    }

    // Always log to console
    const consoleMessage = `[Omni ID ${category}] ${message}`
    switch (level) {
      case "error":
        console.error(consoleMessage, data || "")
        break
      case "warn":
        console.warn(consoleMessage, data || "")
        break
      case "debug":
        console.debug(consoleMessage, data || "")
        break
      default:
        console.log(consoleMessage, data || "")
    }

    // Notify listeners
    this.notifyListeners()
  }

  info(category: string, message: string, data?: any) {
    this.log("info", category, message, data)
  }

  warn(category: string, message: string, data?: any) {
    this.log("warn", category, message, data)
  }

  error(category: string, message: string, data?: any) {
    this.log("error", category, message, data)
  }

  debug(category: string, message: string, data?: any) {
    this.log("debug", category, message, data)
  }

  getLogs() {
    return [...this.logs]
  }

  clearLogs() {
    this.logs = []
    this.notifyListeners()
  }

  subscribe(listener: (logs: LogEntry[]) => void) {
    this.listeners.push(listener)
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener)
    }
  }

  private notifyListeners() {
    this.listeners.forEach((listener) => listener([...this.logs]))
  }
}

export const debugLogger = new DebugLogger()
