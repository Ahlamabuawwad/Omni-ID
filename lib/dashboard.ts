"use client"

import { decrypt } from "./auth"
import { getTransactions } from "./payment"
import { getUserIdentities } from "./auth"

export interface DashboardStats {
  totalUsers: number
  connectedRobots: number
  recentPayments: number
  notifications: number
  robotsOnline: number
  robotsOffline: number
  robotsMaintenance: number
  avgUptime: number
  verifiedIdentities: number
  pendingIdentities: number
  underReviewIdentities: number
  totalIdentities: number
  personalIdentities: number
  vehicleIdentities: number
  corporateIdentities: number
  propertyIdentities: number
  financialIdentities: number
  accessIdentities: number
  supplyIdentities: number
  aiIdentities: number
  educationIdentities: number
  lastSyncTime: string
}

export interface RobotData {
  id: string
  name: string
  model: string
  serialNumber: string
  did: string
  status: "online" | "offline" | "maintenance"
  batteryLevel: number
  lastActive: string
  uptime: number
}

export interface TransactionGraphData {
  date: string
  amount: number
  type: "send" | "receive"
}

export interface IdentityAnalytics {
  categoryDistribution: { name: string; value: number; color: string; icon: string }[]
  verificationStatus: { name: string; value: number; color: string }[]
  typeBreakdown: { type: string; count: number; verified: number }[]
}

// Get all robots for current user
export function getUserRobots(userId: string): RobotData[] {
  if (typeof window === "undefined") return []

  const encrypted = localStorage.getItem(`omni_robots_${userId}`)
  if (!encrypted) return []

  try {
    const decrypted = decrypt(encrypted)
    return JSON.parse(decrypted)
  } catch {
    return []
  }
}

// Get dashboard statistics
export function getDashboardStats(userId: string): DashboardStats {
  const robots = getUserRobots(userId)
  const transactions = getTransactions(userId)
  const identities = getUserIdentities(userId)

  // Calculate robot stats
  const robotsOnline = robots.filter((r) => r.status === "online").length
  const robotsOffline = robots.filter((r) => r.status === "offline").length
  const robotsMaintenance = robots.filter((r) => r.status === "maintenance").length

  // Calculate average uptime
  const avgUptime = robots.length > 0 ? robots.reduce((sum, r) => sum + r.uptime, 0) / robots.length : 0

  // Calculate recent payments (last 7 days)
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  const recentPayments = transactions.filter((t) => new Date(t.timestamp) > sevenDaysAgo).length

  const verifiedIdentities = identities.filter((i) => i.verified).length
  const pendingIdentities = identities.filter((i) => i.status === "pending").length
  const underReviewIdentities = identities.filter((i) => i.status === "suspended").length

  const totalIdentities = identities.length
  const personalIdentities = identities.filter((i) => i.type === "personal").length
  const vehicleIdentities = identities.filter((i) => i.type === "vehicle").length
  const corporateIdentities = identities.filter((i) => i.type === "corporate").length
  const propertyIdentities = identities.filter((i) => i.type === "property").length
  const financialIdentities = identities.filter((i) => i.type === "financial").length
  const accessIdentities = identities.filter((i) => i.type === "access").length
  const supplyIdentities = identities.filter((i) => i.type === "supply").length
  const aiIdentities = identities.filter((i) => i.type === "ai").length
  const educationIdentities = identities.filter((i) => i.type === "education").length

  return {
    totalUsers: 1, // Current user
    connectedRobots: robots.length,
    recentPayments,
    notifications: 2, // Mock notifications
    robotsOnline,
    robotsOffline,
    robotsMaintenance,
    avgUptime,
    verifiedIdentities,
    pendingIdentities,
    underReviewIdentities,
    totalIdentities,
    personalIdentities,
    vehicleIdentities,
    corporateIdentities,
    propertyIdentities,
    financialIdentities,
    accessIdentities,
    supplyIdentities,
    aiIdentities,
    educationIdentities,
    lastSyncTime: new Date().toISOString(),
  }
}

// Get transaction graph data for last 7 days
export function getTransactionGraphData(userId: string): TransactionGraphData[] {
  const transactions = getTransactions(userId)
  const graphData: TransactionGraphData[] = []

  // Get last 7 days
  for (let i = 6; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    const dateStr = date.toISOString().split("T")[0]

    // Sum transactions for this day
    const dayTransactions = transactions.filter((t) => t.timestamp.startsWith(dateStr))

    const sendAmount = dayTransactions.filter((t) => t.type === "send").reduce((sum, t) => sum + Math.abs(t.amount), 0)

    const receiveAmount = dayTransactions.filter((t) => t.type === "receive").reduce((sum, t) => sum + t.amount, 0)

    if (sendAmount > 0) {
      graphData.push({
        date: dateStr,
        amount: sendAmount,
        type: "send",
      })
    }

    if (receiveAmount > 0) {
      graphData.push({
        date: dateStr,
        amount: receiveAmount,
        type: "receive",
      })
    }
  }

  return graphData
}

// Get robot analytics data for charts
export interface RobotAnalytics {
  statusDistribution: { name: string; value: number; color: string }[]
  batteryLevels: { name: string; battery: number }[]
  uptimeData: { name: string; uptime: number }[]
}

export function getRobotAnalytics(userId: string): RobotAnalytics {
  const robots = getUserRobots(userId)

  // Status distribution
  const statusDistribution = [
    {
      name: "Online",
      value: robots.filter((r) => r.status === "online").length,
      color: "#10b981",
    },
    {
      name: "Offline",
      value: robots.filter((r) => r.status === "offline").length,
      color: "#ef4444",
    },
    {
      name: "Maintenance",
      value: robots.filter((r) => r.status === "maintenance").length,
      color: "#f59e0b",
    },
  ]

  // Battery levels (top 5 robots)
  const batteryLevels = robots.slice(0, 5).map((r) => ({
    name: r.name,
    battery: r.batteryLevel,
  }))

  // Uptime data (top 5 robots)
  const uptimeData = robots.slice(0, 5).map((r) => ({
    name: r.name,
    uptime: r.uptime,
  }))

  return {
    statusDistribution,
    batteryLevels,
    uptimeData,
  }
}

// Sync dashboard data (simulates real-time updates)
export function syncDashboardData(userId: string): Promise<{ success: boolean; timestamp: string }> {
  return new Promise((resolve) => {
    // Simulate API call delay
    setTimeout(() => {
      resolve({
        success: true,
        timestamp: new Date().toISOString(),
      })
    }, 1000)
  })
}

// Get identity analytics data for charts
export function getIdentityAnalytics(userId: string): IdentityAnalytics {
  const identities = getUserIdentities(userId)

  // Category distribution with colors
  const categoryDistribution = [
    {
      name: "Personal",
      value: identities.filter((i) => i.type === "personal").length,
      color: "#7A4DFE",
      icon: "user",
    },
    {
      name: "Vehicle",
      value: identities.filter((i) => i.type === "vehicle").length,
      color: "#5CFFEE",
      icon: "car",
    },
    {
      name: "Corporate",
      value: identities.filter((i) => i.type === "corporate").length,
      color: "#FF9F1C",
      icon: "building",
    },
    {
      name: "Property",
      value: identities.filter((i) => i.type === "property").length,
      color: "#10b981",
      icon: "home",
    },
    {
      name: "Financial",
      value: identities.filter((i) => i.type === "financial").length,
      color: "#f59e0b",
      icon: "wallet",
    },
    {
      name: "Access",
      value: identities.filter((i) => i.type === "access").length,
      color: "#8b5cf6",
      icon: "key",
    },
    {
      name: "Supply",
      value: identities.filter((i) => i.type === "supply").length,
      color: "#06b6d4",
      icon: "package",
    },
    {
      name: "AI",
      value: identities.filter((i) => i.type === "ai").length,
      color: "#ec4899",
      icon: "cpu",
    },
    {
      name: "Education",
      value: identities.filter((i) => i.type === "education").length,
      color: "#14b8a6",
      icon: "graduation-cap",
    },
  ].filter((cat) => cat.value > 0) // Only show categories with identities

  // Verification status
  const verificationStatus = [
    {
      name: "Verified",
      value: identities.filter((i) => i.verified).length,
      color: "#10b981",
    },
    {
      name: "Pending",
      value: identities.filter((i) => i.status === "pending").length,
      color: "#f59e0b",
    },
    {
      name: "Under Review",
      value: identities.filter((i) => i.status === "suspended").length,
      color: "#ef4444",
    },
  ]

  // Type breakdown with verification stats
  const typeBreakdown = [
    "personal",
    "vehicle",
    "corporate",
    "property",
    "financial",
    "access",
    "supply",
    "ai",
    "education",
  ]
    .map((type) => {
      const typeIdentities = identities.filter((i) => i.type === type)
      return {
        type,
        count: typeIdentities.length,
        verified: typeIdentities.filter((i) => i.verified).length,
      }
    })
    .filter((item) => item.count > 0)

  return {
    categoryDistribution,
    verificationStatus,
    typeBreakdown,
  }
}
