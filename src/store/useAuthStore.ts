"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ApiUser } from "@/types/api";

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: ApiUser | null;
  hydrated: boolean;
  setTokens: (accessToken: string, refreshToken: string, user: ApiUser | null) => void;
  setUser: (user: ApiUser | null) => void;
  clearAuth: () => void;
  setHydrated: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      hydrated: false,
      setTokens: (accessToken, refreshToken, user) =>
        set({ accessToken, refreshToken, user }),
      setUser: (user) => set({ user }),
      clearAuth: () => set({ accessToken: null, refreshToken: null, user: null }),
      setHydrated: (hydrated) => set({ hydrated }),
    }),
    {
      name: "aponbazar-auth",
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);
