import { useAuthStore } from "@/store/authStore"

interface FetchOptions extends RequestInit {
  skipAuth?: boolean
}

// Wrapper fetch function that adds auth token and handles 401 responses
export async function fetchWithAuth(
  url: string,
  options: FetchOptions = {}
): Promise<Response> {
  const { skipAuth, ...fetchOptions } = options
  const token = useAuthStore.getState().token

  // Add authorization header if we have a token and not skipping auth
  if (token && !skipAuth) {
    fetchOptions.headers = {
      ...fetchOptions.headers,
      Authorization: `Bearer ${token}`,
    }
  }

  let response = await fetch(url, fetchOptions)

  // If we get a 401 and we had a token, try to refresh and retry
  if (response.status === 401 && token && !skipAuth) {
    console.log("Token expired, attempting refresh...")

    const newToken = await useAuthStore.getState().refreshToken()

    if (newToken) {
      // Retry the request with the new token
      fetchOptions.headers = {
        ...fetchOptions.headers,
        Authorization: `Bearer ${newToken}`,
      }

      response = await fetch(url, fetchOptions)
      console.log("Request retried with refreshed token")
    } else {
      // Refresh failed, logout user
      console.error("Token refresh failed, logging out...")
      useAuthStore.getState().logout()

      // Redirect to login
      if (typeof window !== "undefined") {
        window.location.href = "/login"
      }
    }
  }

  return response
}
