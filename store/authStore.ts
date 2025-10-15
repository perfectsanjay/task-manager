import { create } from "zustand"
import { AuthState, User } from "@/types"

async function refreshToken(): Promise<string | null> {
  try {
    const response = await fetch("/api/auth/refresh", {
      method: "POST",
    })

    if (!response.ok) {
      throw new Error("Token refresh failed")
    }

    const data = await response.json()
    return data.token
  } catch (error) {
    console.error("Token refresh error:", error)
    return null
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: false,
  error: null,
  token: null,

  setUser: (user: User | null) => set({ user }),

  setToken: (token: string | null) => set({ token }),

  refreshToken: async () => {
    try {
      const newToken = await refreshToken()
      if (newToken) {
        set({ token: newToken })
        if (typeof window !== "undefined") {
          localStorage.setItem("authToken", newToken)
          document.cookie = `authToken=${newToken}; path=/; max-age=86400; SameSite=Lax`
        }
        return newToken
      }
      return null
    } catch (error) {
      console.error("Error refreshing token:", error)
      return null
    }
  },

  login: async (email: string, password: string) => {
    set({ loading: true, error: null })
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || "Login failed")
      }

      const data = await response.json()
      set({
        user: data.user,
        token: data.token,
        loading: false,
      })

      // Store token in localStorage and cookies
      if (typeof window !== "undefined") {
        localStorage.setItem("authToken", data.token)
        localStorage.setItem("user", JSON.stringify(data.user))
        // Set cookie for middleware access
        document.cookie = `authToken=${data.token}; path=/; max-age=3600; SameSite=Lax`
      }

      // Setup automatic token refresh (refresh 5 minutes before expiry)
      if (typeof window !== "undefined") {
        setTimeout(() => {
          get().refreshToken()
        }, 55 * 60 * 1000)
      }
    } catch (error: any) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  register: async (email: string, password: string) => {
    set({ loading: true, error: null })
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || "Registration failed")
      }

      const data = await response.json()
      set({
        user: data.user,
        token: data.token,
        loading: false,
      })

      // Store token in localStorage and cookies
      if (typeof window !== "undefined") {
        localStorage.setItem("authToken", data.token)
        localStorage.setItem("user", JSON.stringify(data.user))
        // Set cookie for middleware access
        document.cookie = `authToken=${data.token}; path=/; max-age=3600; SameSite=Lax`
      }

      // Setup automatic token refresh (refresh 5 minutes before expiry)
      if (typeof window !== "undefined") {
        setTimeout(() => {
          get().refreshToken()
        }, 55 * 60 * 1000)
      }
    } catch (error: any) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  logout: () => {
    set({ user: null, token: null, loading: false, error: null })
    if (typeof window !== "undefined") {
      localStorage.removeItem("authToken")
      // Clear cookie
      document.cookie =
        "authToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
    }
  },
}))
