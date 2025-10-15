import { NextRequest, NextResponse } from "next/server"
import { initializeApp, getApps } from "firebase/app"
import { getAuth } from "firebase/auth"
import { firebaseConfig } from "@/lib/firebase/config"

// Initialize Firebase client for auth
if (!getApps().length) {
  initializeApp(firebaseConfig)
}

const auth = getAuth()

export async function POST(request: NextRequest) {
  try {
    // Get current user from Firebase Auth
    const user = auth.currentUser

    if (!user) {
      return NextResponse.json(
        { message: "No authenticated user found" },
        { status: 401 }
      )
    }

    // Force refresh the token
    const token = await user.getIdToken(true)

    return NextResponse.json({
      token,
      user: {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
      },
    })
  } catch (error: any) {
    console.error("Token refresh error:", error)
    return NextResponse.json(
      { message: error.message || "Token refresh failed" },
      { status: 401 }
    )
  }
}
