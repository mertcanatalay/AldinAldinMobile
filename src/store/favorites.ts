import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '@/api/types';
import { persistStorage } from './storage';

export type FavProduct = Pick<Product, 'id' | 'name' | 'price' | 'image' | 'stock' | 'freeShipping'>;

interface FavoritesState {
  items: FavProduct[];
  toggle: (p: FavProduct) => void;
  remove: (id: string) => void;
  clear: () => void;
}

// Misafir favorileri cihazda tutulur; girişte hesaba aktarılır (bkz. useFavorites)
export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      items: [],
      toggle: (p) =>
        set((s) => ({
          items: s.items.some((i) => i.id === p.id)
            ? s.items.filter((i) => i.id !== p.id)
            : [{ id: p.id, name: p.name, price: p.price, image: p.image, stock: p.stock, freeShipping: p.freeShipping }, ...s.items],
        })),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      clear: () => set({ items: [] }),
    }),
    { name: 'aldinaldin-favorites', storage: persistStorage },
  ),
);

