import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ThemeMode = "light" | "dark";
export type CatalogViewMode = "grid" | "list";

interface PreferencesState {
  theme: ThemeMode;
  catalogViewMode: CatalogViewMode;
  toggleTheme: () => void;
  setCatalogViewMode: (mode: CatalogViewMode) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      theme: "light",
      catalogViewMode: "grid",
      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === "light" ? "dark" : "light",
        })),
      setCatalogViewMode: (mode) => set({ catalogViewMode: mode }),
    }),
    {
      name: "travel-planner:preferences:v1",
    },
  ),
);
