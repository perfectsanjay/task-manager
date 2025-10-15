import { create } from "zustand"
import { Task, TaskState } from "@/types"
import { fetchWithAuth } from "@/lib/api"

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  loading: false,
  error: null,

  fetchTasks: async (projectId: string) => {
    set({ loading: true, error: null })
    try {
      const response = await fetchWithAuth(`/api/tasks?projectId=${projectId}`)

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || "Failed to fetch tasks")
      }

      const data = await response.json()
      set({ tasks: data.tasks, loading: false })
    } catch (error: any) {
      set({ error: error.message, loading: false })
      console.error("Fetch tasks error:", error)
    }
  },

  addTask: async (task: Omit<Task, "id" | "createdAt" | "updatedAt">) => {
    set({ loading: true, error: null })
    try {
      const response = await fetchWithAuth("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(task),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || "Failed to add task")
      }

      const data = await response.json()
      set((state) => ({
        tasks: [...state.tasks, data.task],
        loading: false,
      }))
    } catch (error: any) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  updateTask: async (id: string, updates: Partial<Task>) => {
    set({ loading: true, error: null })
    try {
      const response = await fetchWithAuth(`/api/tasks?id=${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || "Failed to update task")
      }

      const data = await response.json()
      set((state) => ({
        tasks: state.tasks.map((task) => (task.id === id ? data.task : task)),
        loading: false,
      }))
    } catch (error: any) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  deleteTask: async (id: string) => {
    set({ loading: true, error: null })
    try {
      const response = await fetchWithAuth(`/api/tasks?id=${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || "Failed to delete task")
      }

      set((state) => ({
        tasks: state.tasks.filter((task) => task.id !== id),
        loading: false,
      }))
    } catch (error: any) {
      set({ error: error.message, loading: false })
      throw error
    }
  },
}))
