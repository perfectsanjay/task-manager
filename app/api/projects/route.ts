import { NextRequest, NextResponse } from "next/server"
import { adminAuth, adminDb } from "@/lib/firebase/admin"

async function verifyAuth(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Unauthorized")
  }

  const token = authHeader.split("Bearer ")[1]
  const decodedToken = await adminAuth.verifyIdToken(token)
  return decodedToken.uid
}

// Fetch all projects for the authenticated user
export async function GET(request: NextRequest) {
  try {
    const userId = await verifyAuth(request)

    const projectsSnapshot = await adminDb
      .collection("projects")
      .where("userId", "==", userId)
      .get()

    const projects = projectsSnapshot.docs
      .map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      .sort((a: any, b: any) => {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })

    return NextResponse.json({ projects })
  } catch (error: any) {
    console.error("Fetch projects error:", error)
    return NextResponse.json(
      { message: error.message || "Failed to fetch projects" },
      { status: error.message === "Unauthorized" ? 401 : 500 }
    )
  }
}

// Create a new project
export async function POST(request: NextRequest) {
  try {
    const userId = await verifyAuth(request)
    const { name, description } = await request.json()

    if (!name) {
      return NextResponse.json(
        { message: "Project name is required" },
        { status: 400 }
      )
    }

    const projectData = {
      name,
      description: description || "",
      userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const docRef = await adminDb.collection("projects").add(projectData)
    const project = { id: docRef.id, ...projectData }

    return NextResponse.json({ project }, { status: 201 })
  } catch (error: any) {
    console.error("Create project error:", error)
    return NextResponse.json(
      { message: error.message || "Failed to create project" },
      { status: error.message === "Unauthorized" ? 401 : 500 }
    )
  }
}

// Update a project
export async function PUT(request: NextRequest) {
  try {
    const userId = await verifyAuth(request)
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json(
        { message: "Project ID is required" },
        { status: 400 }
      )
    }

    const { name, description } = await request.json()

    const projectDoc = await adminDb.collection("projects").doc(id).get()
    if (!projectDoc.exists) {
      return NextResponse.json(
        { message: "Project not found" },
        { status: 404 }
      )
    }

    if (projectDoc.data()?.userId !== userId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 403 })
    }

    const updateData: any = {
      updatedAt: new Date().toISOString(),
    }
    if (name !== undefined) updateData.name = name
    if (description !== undefined) updateData.description = description

    await adminDb.collection("projects").doc(id).update(updateData)

    const updatedDoc = await adminDb.collection("projects").doc(id).get()
    const project = { id: updatedDoc.id, ...updatedDoc.data() }

    return NextResponse.json({ project })
  } catch (error: any) {
    console.error("Update project error:", error)
    return NextResponse.json(
      { message: error.message || "Failed to update project" },
      { status: error.message === "Unauthorized" ? 401 : 500 }
    )
  }
}

// Delete a project
export async function DELETE(request: NextRequest) {
  try {
    const userId = await verifyAuth(request)
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json(
        { message: "Project ID is required" },
        { status: 400 }
      )
    }

    const projectDoc = await adminDb.collection("projects").doc(id).get()
    if (!projectDoc.exists) {
      return NextResponse.json(
        { message: "Project not found" },
        { status: 404 }
      )
    }

    if (projectDoc.data()?.userId !== userId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 403 })
    }

    const tasksSnapshot = await adminDb
      .collection("tasks")
      .where("projectId", "==", id)
      .get()

    const batch = adminDb.batch()
    tasksSnapshot.docs.forEach((doc) => {
      batch.delete(doc.ref)
    })
    batch.delete(adminDb.collection("projects").doc(id))
    await batch.commit()

    return NextResponse.json({ message: "Project deleted successfully" })
  } catch (error: any) {
    console.error("Delete project error:", error)
    return NextResponse.json(
      { message: error.message || "Failed to delete project" },
      { status: error.message === "Unauthorized" ? 401 : 500 }
    )
  }
}
