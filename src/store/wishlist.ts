import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface WishlistState {
  /** Most-recently-added id first. Only ids are persisted — product data
   * (price, stock, images) always comes from the API cache, so it's never
   * stale. */
  ids: string[];
  add: (id: string) => void;
  remove: (id: string) => void;
  toggle: (id: string) => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      add: (id) => {
        if (get().ids.includes(id)) return;
        set((state) => ({ ids: [id, ...state.ids] }));
      },
      remove: (id) => {
        set((state) => ({ ids: state.ids.filter((existing) => existing !== id) }));
      },
      toggle: (id) => {
        const { ids, add, remove } = get();
        if (ids.includes(id)) remove(id);
        else add(id);
      },
    }),
    {
      name: 'wishlist',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ ids: state.ids }),
    },
  ),
);

export function useIsWishlisted(id: string): boolean {
  return useWishlistStore((state) => state.ids.includes(id));
}

export function useWishlistCount(): number {
  return useWishlistStore((state) => state.ids.length);
}
