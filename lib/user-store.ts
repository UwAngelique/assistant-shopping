"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { User } from "./api"

interface UserStore {
  user: User | null
  setUser: (user: User | null) => void
  logout: () => void
  isAuthenticated: () => boolean
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      user: null,
      setUser: (user) => set({ user }),
      logout: () => set({ user: null }),
      isAuthenticated: () => get().user !== null,
    }),
    {
      name: "user-auth",
    }
  )
)

