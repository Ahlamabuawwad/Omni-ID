import { NextResponse } from "next/server"
import { encrypt } from "@/lib/auth"

// Pi Network authentication verification endpoint
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { uid, username, accessToken } = body

    console.log("[v0] Pi auth verification request:", { uid, username })

    // Validate required fields
    if (!uid || !username || !accessToken) {
      return NextResponse.json({ success: false, message: "Missing required fields" }, { status: 400 })
    }

    // In production, verify the accessToken with Pi Network API
    // For now, we'll accept the authentication and create/update user

    // Check if user exists in database
    const users = getUsersFromStorage()
    let user = users.find((u) => u.piUid === uid)

    if (user) {
      // Update existing user
      user.username = username
      user.lastLogin = new Date().toISOString()
      console.log("[v0] Existing Pi user logged in:", username)
    } else {
      // Create new user
      user = {
        id: `user_${Date.now()}`,
        piUid: uid,
        username,
        email: `${username}@pi.network`,
        name: username,
        piId: `PI${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        password: encrypt(`pi_${uid}_${Date.now()}`), // Generate secure password
      }
      users.push(user)
      console.log("[v0] New Pi user created:", username)
    }

    saveUsersToStorage(users)

    // Create session token
    const sessionToken = encrypt(`${user.id}:${Date.now()}:${Math.random()}`)

    // Return user data without password
    const { password, ...userWithoutPassword } = user

    return NextResponse.json({
      success: true,
      message: "Pi authentication successful",
      user: userWithoutPassword,
      sessionToken,
    })
  } catch (error) {
    console.error("[v0] Pi auth verification error:", error)
    return NextResponse.json({ success: false, message: "Authentication verification failed" }, { status: 500 })
  }
}

// Helper functions for user storage
function getUsersFromStorage() {
  if (typeof window === "undefined") {
    // Server-side: use a simple in-memory store or database
    // For demo purposes, return empty array
    return []
  }
  return []
}

function saveUsersToStorage(users: any[]) {
  // In production, save to database
  console.log("[v0] Saving users to database:", users.length)
}
