import { NextRequest, NextResponse } from "next/server"
import { initializeApp, getApps } from "firebase/app"
import { getAuth, signInWithEmailAndPassword } from "firebase/auth"
import { firebaseConfig } from "@/lib/firebase/config"

// Initialize Firebase client for auth
if (!getApps().length) {
  initializeApp(firebaseConfig)
}

const auth = getAuth()

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required" },
        { status: 400 }
      )
    }

    // Sign in with Firebase Authentication
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    )
    const user = userCredential.user

    // Get ID token
    const token = await user.getIdToken()

    return NextResponse.json({
      user: {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
      },
      token,
    })
  } catch (error: any) {
    console.error("Login error:", error)
    return NextResponse.json(
      { message: error.message || "Login failed" },
      { status: 401 }
    )
  }
}
