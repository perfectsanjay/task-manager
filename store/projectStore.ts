import { create } from "zustand"
import { Project, ProjectState } from "@/types"
import { fetchWithAuth } from "@/lib/api"

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  loading: false,
  error: null,

  fetchProjects: async () => {
    set({ loading: true, error: null })
    try {
      const response = await fetchWithAuth("/api/projects")

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || "Failed to fetch projects")
      }

      const data = await response.json()
      set({ projects: data.projects, loading: false })
    } catch (error: any) {
      set({ error: error.message, loading: false })
      console.error("Fetch projects error:", error)
    }
  },

  addProject: async (
    project: Omit<Project, "id" | "createdAt" | "updatedAt">
  ) => {
    set({ loading: true, error: null })
    try {
      const response = await fetchWithAuth("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(project),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || "Failed to add project")
      }

      const data = await response.json()
      set((state) => ({
        projects: [data.project, ...state.projects],
        loading: false,
      }))
    } catch (error: any) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  updateProject: async (id: string, updates: Partial<Project>) => {
    set({ loading: true, error: null })
    try {
      const response = await fetchWithAuth(`/api/projects?id=${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || "Failed to update project")
      }

      const data = await response.json()
      set((state) => ({
        projects: state.projects.map((p) => (p.id === id ? data.project : p)),
        loading: false,
      }))
    } catch (error: any) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  deleteProject: async (id: string) => {
    set({ loading: true, error: null })
    try {
      const response = await fetchWithAuth(`/api/projects?id=${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || "Failed to delete project")
      }

      set((state) => ({
        projects: state.projects.filter((p) => p.id !== id),
        loading: false,
      }))
    } catch (error: any) {
      set({ error: error.message, loading: false })
      throw error
    }
  },
}))
