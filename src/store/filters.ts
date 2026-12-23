import { create } from 'zustand';
import type { CatalogParams } from '@/api/types';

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

/** Seçili kategori, arama ve filtreleri API sorgusuna çevirir (filtreleme sunucuda) */
export function toCatalogParams(category: string, search: string, f: Filters): Omit<CatalogParams, 'page' | 'pageSize'> {
  const price =
    f.price === 'low' ? { maxPrice: 999.99 } : f.price === 'mid' ? { minPrice: 1000, maxPrice: 3000 } : f.price === 'high' ? { minPrice: 3000.01 } : {};
  return {
    category: category === 'Tümü' ? undefined : category,
    search: search.trim() || undefined,
    brands: f.brands.length ? f.brands : undefined,
    ...price,
    freeShipping: f.freeShipping || undefined,
    inStock: f.inStock || undefined,
    sort: f.sort === 'recommended' ? undefined : f.sort,
  };
}
