import { create } from 'zustand';
import type { Product } from '@/api/types';

export type SortKey = 'recommended' | 'priceAsc' | 'priceDesc' | 'mostReviewed';
export type PriceRange = 'all' | 'low' | 'mid' | 'high';

export const SORT_LABELS: Record<SortKey, string> = {
  recommended: 'Önerilen',
  priceAsc: 'Fiyat: Düşükten Yükseğe',
  priceDesc: 'Fiyat: Yüksekten Düşüğe',
  mostReviewed: 'En Çok Değerlendirilen',
};

export const PRICE_LABELS: Record<Exclude<PriceRange, 'all'>, string> = {
  low: '0 – 1.000 ₺',
  mid: '1.000 – 3.000 ₺',
  high: '3.000 ₺+',
};

export interface Filters {
  sort: SortKey;
  price: PriceRange;
  brands: string[];
  freeShipping: boolean;
  inStock: boolean;
}

export const emptyFilters: Filters = { sort: 'recommended', price: 'all', brands: [], freeShipping: false, inStock: false };

interface FilterState {
  category: string;      // 'Tümü' veya kategori adı
  search: string;
  filters: Filters;
  setCategory: (c: string) => void;
  setSearch: (s: string) => void;
  setFilters: (f: Filters) => void;
}

export const useFilterStore = create<FilterState>((set) => ({
  category: 'Tümü',
  search: '',
  filters: emptyFilters,
  setCategory: (category) => set({ category }),
  setSearch: (search) => set({ search }),
  setFilters: (filters) => set({ filters }),
}));

export const activeFilterCount = (f: Filters) =>
  (f.sort !== 'recommended' ? 1 : 0) + (f.price !== 'all' ? 1 : 0) + f.brands.length + (f.freeShipping ? 1 : 0) + (f.inStock ? 1 : 0);

export function applyFilters(products: Product[], f: Filters) {
  const list = products.filter(
    (p) =>
      (f.price === 'all' || (f.price === 'low' ? p.price < 1000 : f.price === 'mid' ? p.price >= 1000 && p.price <= 3000 : p.price > 3000)) &&
      (f.brands.length === 0 || f.brands.includes(p.brand)) &&
      (!f.freeShipping || p.freeShipping) &&
      (!f.inStock || p.stock > 0),
  );
  switch (f.sort) {
    case 'priceAsc': return [...list].sort((a, b) => a.price - b.price);
    case 'priceDesc': return [...list].sort((a, b) => b.price - a.price);
    case 'mostReviewed': return [...list].sort((a, b) => b.reviewCount - a.reviewCount);
    default: return list;
  }
}
