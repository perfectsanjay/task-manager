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

// Fetch all tasks for a specific project
export async function GET(request: NextRequest) {
  try {
    const userId = await verifyAuth(request)
    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get("projectId")

    if (!projectId) {
      return NextResponse.json(
        { message: "Project ID is required" },
        { status: 400 }
      )
    }

    const projectDoc = await adminDb.collection("projects").doc(projectId).get()
    if (!projectDoc.exists || projectDoc.data()?.userId !== userId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 403 })
    }

    const tasksSnapshot = await adminDb
      .collection("tasks")
      .where("projectId", "==", projectId)
      .get()

    const tasks = tasksSnapshot.docs
      .map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      .sort((a: any, b: any) => {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })

    return NextResponse.json({ tasks })
  } catch (error: any) {
    console.error("Fetch tasks error:", error)
    return NextResponse.json(
      { message: error.message || "Failed to fetch tasks" },
      { status: error.message === "Unauthorized" ? 401 : 500 }
    )
  }
}

// Create a new task
export async function POST(request: NextRequest) {
  try {
    const userId = await verifyAuth(request)
    const { title, status, dueDate, projectId } = await request.json()

    if (!title || !projectId) {
      return NextResponse.json(
        { message: "Title and project ID are required" },
        { status: 400 }
      )
    }

    if (!["todo", "in-progress", "done"].includes(status)) {
      return NextResponse.json(
        { message: "Invalid status value" },
        { status: 400 }
      )
    }

    const projectDoc = await adminDb.collection("projects").doc(projectId).get()
    if (!projectDoc.exists || projectDoc.data()?.userId !== userId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 403 })
    }

    const taskData = {
      title,
      status: status || "todo",
      dueDate: dueDate || null,
      projectId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const docRef = await adminDb.collection("tasks").add(taskData)
    const task = { id: docRef.id, ...taskData }

    return NextResponse.json({ task }, { status: 201 })
  } catch (error: any) {
    console.error("Create task error:", error)
    return NextResponse.json(
      { message: error.message || "Failed to create task" },
      { status: error.message === "Unauthorized" ? 401 : 500 }
    )
  }
}

// Update a task
export async function PUT(request: NextRequest) {
  try {
    const userId = await verifyAuth(request)
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json(
        { message: "Task ID is required" },
        { status: 400 }
      )
    }

    const { title, status, dueDate } = await request.json()

    const taskDoc = await adminDb.collection("tasks").doc(id).get()
    if (!taskDoc.exists) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 })
    }

    const taskData = taskDoc.data()
    const projectDoc = await adminDb
      .collection("projects")
      .doc(taskData?.projectId)
      .get()
    if (!projectDoc.exists || projectDoc.data()?.userId !== userId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 403 })
    }

    if (status && !["todo", "in-progress", "done"].includes(status)) {
      return NextResponse.json(
        { message: "Invalid status value" },
        { status: 400 }
      )
    }

    const updateData: any = {
      updatedAt: new Date().toISOString(),
    }
    if (title !== undefined) updateData.title = title
    if (status !== undefined) updateData.status = status
    if (dueDate !== undefined) updateData.dueDate = dueDate

    await adminDb.collection("tasks").doc(id).update(updateData)

    const updatedDoc = await adminDb.collection("tasks").doc(id).get()
    const task = { id: updatedDoc.id, ...updatedDoc.data() }

    return NextResponse.json({ task })
  } catch (error: any) {
    console.error("Update task error:", error)
    return NextResponse.json(
      { message: error.message || "Failed to update task" },
      { status: error.message === "Unauthorized" ? 401 : 500 }
    )
  }
}

// Delete a task
export async function DELETE(request: NextRequest) {
  try {
    const userId = await verifyAuth(request)
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json(
        { message: "Task ID is required" },
        { status: 400 }
      )
    }

    const taskDoc = await adminDb.collection("tasks").doc(id).get()
    if (!taskDoc.exists) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 })
    }

    const taskData = taskDoc.data()
    const projectDoc = await adminDb
      .collection("projects")
      .doc(taskData?.projectId)
      .get()
    if (!projectDoc.exists || projectDoc.data()?.userId !== userId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 403 })
    }

    await adminDb.collection("tasks").doc(id).delete()

    return NextResponse.json({ message: "Task deleted successfully" })
  } catch (error: any) {
    console.error("Delete task error:", error)
    return NextResponse.json(
      { message: error.message || "Failed to delete task" },
      { status: error.message === "Unauthorized" ? 401 : 500 }
    )
  }
}
