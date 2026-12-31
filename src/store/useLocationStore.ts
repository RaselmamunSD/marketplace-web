"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LocationItem } from "@/types/api";

interface LocationState {
  division: LocationItem | null;
  district: LocationItem | null;
  area: LocationItem | null;
  setLocation: (loc: {
    division?: LocationItem | null;
    district?: LocationItem | null;
    area?: LocationItem | null;
  }) => void;
  clearLocation: () => void;
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set) => ({
      division: null,
      district: null,
      area: null,
      setLocation: ({ division = null, district = null, area = null }) =>
        set({ division, district, area }),
      clearLocation: () => set({ division: null, district: null, area: null }),
    }),
    { name: "aponbazar-location" }
  )
);
