import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '@/api/types';
import { persistStorage } from './storage';

type FavProduct = Pick<Product, 'id' | 'name' | 'price' | 'image' | 'stock' | 'freeShipping'>;

interface FavoritesState {
  items: FavProduct[];
  toggle: (p: FavProduct) => void;
  remove: (id: string) => void;
}

// Web UI'daki gibi cihazda tutulur (API'de favori uç noktası yok)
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
    }),
    { name: 'aldinaldin-favorites', storage: persistStorage },
  ),
);

export const useIsFavorite = (id: string) => useFavoritesStore((s) => s.items.some((i) => i.id === id));
