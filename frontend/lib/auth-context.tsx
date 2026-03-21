"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { authApi, type User as ApiUser } from "./api-client"

interface User {
  id: string
  email: string
  name: string
  avatar?: string
  subscription?: {
    plan: string
    status: string
  }
  streak?: {
    current: number
  }
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say'
  isOAuth?: boolean
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<boolean>
  register: (email: string, password: string, name: string) => Promise<boolean>
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Transform API user to local user format
  const transformUser = (apiUser: ApiUser): User => ({
    id: apiUser._id,
    email: apiUser.email,
    name: apiUser.name,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${apiUser.email}`,
    subscription: apiUser.subscription,
    gender: apiUser.gender,
    isOAuth: apiUser.isOAuth,
  })

  // Check for stored token and fetch user on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("auth_token")

      // Also check for cached user data (from OAuth callback)
      const cachedUser = localStorage.getItem("gradia_user")

      if (token) {
        try {
          // Try to get fresh user data from API
          const response = await authApi.getMe() as any
          // Handle nested response structure: { success, data: { user } }
          const userData = response?.data?.user || response?.user
          if (userData) {
            setUser(transformUser(userData))
          } else if (cachedUser) {
            // Fallback to cached user data
            const parsed = JSON.parse(cachedUser)
            setUser({
              id: parsed._id || parsed.id,
              email: parsed.email,
              name: parsed.name,
              avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${parsed.email}`,
              subscription: parsed.subscription,
              gender: parsed.gender,
              isOAuth: parsed.isOAuth,
            })
          }
        } catch (error) {
          console.error("Failed to fetch user:", error)
          // If API fails but we have cached user, use that
          if (cachedUser) {
            try {
              const parsed = JSON.parse(cachedUser)
              setUser({
                id: parsed._id || parsed.id,
                email: parsed.email,
                name: parsed.name,
                avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${parsed.email}`,
                subscription: parsed.subscription,
                gender: parsed.gender,
                isOAuth: parsed.isOAuth,
              })
            } catch {
              // Invalid cached data, clear everything
              localStorage.removeItem("auth_token")
              localStorage.removeItem("gradia_user")
            }
          } else {
            // Token is invalid, clear it
            localStorage.removeItem("auth_token")
          }
        }
      }
      setIsLoading(false)
    }
    initAuth()
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await authApi.login(email, password) as any
      // Handle nested response: { success, data: { token, user } }
      const token = response?.data?.token || response?.token
      const userData = response?.data?.user || response?.user

      if (token && userData) {
        localStorage.setItem("auth_token", token)
        localStorage.setItem("gradia_user", JSON.stringify(userData))
        setUser(transformUser(userData))
        return true
      }
      return false
    } catch (error) {
      console.error("Login failed:", error)
      return false
    }
  }

  const register = async (email: string, password: string, name: string): Promise<boolean> => {
    try {
      const response = await authApi.register({ email, password, name }) as any
      // Handle nested response: { success, data: { token, user } }
      const token = response?.data?.token || response?.token
      const userData = response?.data?.user || response?.user

      if (token && userData) {
        localStorage.setItem("auth_token", token)
        localStorage.setItem("gradia_user", JSON.stringify(userData))
        setUser(transformUser(userData))
        return true
      }
      return false
    } catch (error) {
      console.error("Registration failed:", error)
      return false
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("auth_token")
    localStorage.removeItem("gradia_user")
  }

  const refreshUser = async () => {
    try {
      const response = await authApi.getMe() as any
      const userData = response?.data?.user || response?.user
      if (userData) {
        setUser(transformUser(userData))
        localStorage.setItem("gradia_user", JSON.stringify(userData))
      }
    } catch (error) {
      console.error("Failed to refresh user:", error)
    }
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
