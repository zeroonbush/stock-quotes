import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { WatchItem } from "@/lib/types/stock";

interface WatchlistState {
  items: WatchItem[];
  add: (item: WatchItem) => void;
  remove: (code: string) => void;
  has: (code: string) => boolean;
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (item) =>
        set((state) => ({
          items: [
            ...state.items.filter((i) => i.code !== item.code),
            item,
          ],
        })),
      remove: (code) =>
        set((state) => ({
          items: state.items.filter((i) => i.code !== code),
        })),
      has: (code) => get().items.some((i) => i.code === code),
    }),
    { name: "a-share-watchlist" },
  ),
);
