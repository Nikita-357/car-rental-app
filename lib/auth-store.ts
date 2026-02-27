import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface User {
  id: string
  email: string
  name: string
  licenseNumber: string
  verified: boolean
  role: "user" | "admin"
  createdAt: Date
}

interface AuthStore {
  user: User | null
  isLoading: boolean
  isHydrated: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (email: string, password: string, name: string, licenseNumber: string) => Promise<void>
  logout: () => void
  setHasHydrated: (state: boolean) => void
  isAuthenticated: boolean
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isLoading: false,
      isHydrated: false,
      isAuthenticated: false,

      setHasHydrated: (state) => {
        set({ isHydrated: state })
      },

      login: async (email: string, password: string) => {
        set({ isLoading: true })
        try {
          const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
          })

          if (!res.ok) {
            const data = await res.json()
            throw new Error(data.message || "Login failed")
          }

          const userData = await res.json()
          const user = { ...userData, id: userData.id || userData._id?.toString() }
          set({ user, isLoading: false, isAuthenticated: true })
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      signup: async (email: string, password: string, name: string, licenseNumber: string) => {
        set({ isLoading: true })
        try {
          const res = await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password, name, licenseNumber }),
          })

          if (!res.ok) {
            const data = await res.json()
            throw new Error(data.message || "Signup failed")
          }

          const userData = await res.json()
          const user = { ...userData, id: userData.id || userData._id?.toString() }
          set({ user, isLoading: false, isAuthenticated: true })
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      logout: () => {
        set({ user: null, isAuthenticated: false })
      },
    }),
    {
      name: "auth-store",
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    },
  ),
)
