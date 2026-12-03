import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SavedDestination {
  destinationId: string;
  addedAt: string;
}

interface WishlistState {
  items: SavedDestination[];
  toggleSaved: (destinationId: string) => void;
  removeSaved: (destinationId: string) => void;
  clearAll: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set) => ({
      items: [],
      toggleSaved: (destinationId) => {
        const normalized = destinationId.toUpperCase();
        set((state) => {
          const exists = state.items.some((item) => item.destinationId === normalized);
          if (exists) {
            return {
              items: state.items.filter((item) => item.destinationId !== normalized),
            };
          }
          return {
            items: [
              { destinationId: normalized, addedAt: new Date().toISOString() },
              ...state.items,
            ],
          };
        });
      },
      removeSaved: (destinationId) => {
        const normalized = destinationId.toUpperCase();
        set((state) => ({
          items: state.items.filter((item) => item.destinationId !== normalized),
        }));
      },
      clearAll: () => set({ items: [] }),
    }),
    {
      name: 'travel-planner:wishlist:v1',
    },
  ),
);