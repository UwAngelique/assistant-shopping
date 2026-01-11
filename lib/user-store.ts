"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { User } from "./api"

interface UserStore {
  user: User | null
  setUser: (user: User | null) => void
  logout: () => void
  isAuthenticated: () => boolean
  isSeller: () => boolean
  isBuyer: () => boolean
  canAccessSellerDashboard: () => boolean
  isOwner: () => boolean
  isManager: () => boolean
  isStaff: () => boolean
  isEmployee: () => boolean
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      user: null,
      setUser: (user) => set({ user }),
      logout: () => set({ user: null }),
      isAuthenticated: () => get().user !== null,
      isSeller: () => {
        const user = get().user
        return user !== null && user.role === "SELLER"
      },
      isBuyer: () => {
        const user = get().user
        return user !== null && (user.role === "BUYER" || !user.role) && !user.employer
      },
      canAccessSellerDashboard: () => {
        const user = get().user
        return user !== null && (user.role === "SELLER" || user.employer !== null)
      },
      isEmployee: () => {
        const user = get().user
        return user !== null && user.employer !== null && user.employer !== undefined
      },
      isOwner: () => {
        const user = get().user
        return user !== null && user.employeeRole === "OWNER"
      },
      isManager: () => {
        const user = get().user
        return user !== null && user.employeeRole === "MANAGER"
      },
      isStaff: () => {
        const user = get().user
        return user !== null && user.employeeRole === "STAFF"
      },
    }),
    {
      name: "user-auth",
    }
  )
)

