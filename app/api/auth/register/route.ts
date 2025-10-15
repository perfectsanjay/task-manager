import { NextRequest, NextResponse } from "next/server"
import { initializeApp, getApps } from "firebase/app"
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth"
import { firebaseConfig } from "@/lib/firebase/config"
import { adminDb } from "@/lib/firebase/admin"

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

    if (password.length < 6) {
      return NextResponse.json(
        { message: "Password must be at least 6 characters" },
        { status: 400 }
      )
    }

    // Create user with Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    )
    const user = userCredential.user
    const token = await user.getIdToken()

    // Create user document in Firestore
    await adminDb.collection("users").doc(user.uid).set({
      email: user.email,
      createdAt: new Date().toISOString(),
    })

    return NextResponse.json(
      {
        user: {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
        },
        token,
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Registration error:", error)
    return NextResponse.json(
      { message: error.message || "Registration failed" },
      { status: 400 }
    )
  }
}
