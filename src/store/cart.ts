import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '@/api/types';
import { persistStorage } from './storage';

export const FREE_SHIPPING_LIMIT = 500;   // API: OrderCommands.FreeShippingLimit
export const STANDARD_FEE = 49.9;
export const SAME_DAY_FEE = 99.9;

export interface CartItem {
  key: string;                // satıcı teklifi + renk
  product: Pick<Product, 'id' | 'name' | 'price' | 'image' | 'stock' | 'freeShipping'> & Partial<Pick<Product, 'listingId' | 'sellerName'>>;
  quantity: number;
  color?: string;
}

interface CartState {
  items: CartItem[];
  add: (product: CartItem['product'], quantity?: number, color?: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
}

/** Sepet satırının teklif kimliği (eski verilerde teklif yoksa ürün) */
export const listingIdOf = (p: Pick<Product, 'id' | 'listingId'>) => p.listingId ?? p.id;
/** API'ye gönderilecek satır kimliği: teklif biliniyorsa listingId, değilse productId */
export const lineRef = (p: Pick<Product, 'id' | 'listingId'>) => (p.listingId ? { listingId: p.listingId } : { productId: p.id });
export const cartKey = (p: Pick<Product, 'id' | 'listingId'>, color?: string | null) => `${listingIdOf(p)}:${color ?? ''}`;

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (product, quantity = 1, color) =>
        set((s) => {
          const key = cartKey(product, color);
          const existing = s.items.find((i) => i.key === key);
          if (existing)
            return { items: s.items.map((i) => (i.key === key ? { ...i, quantity: Math.min(i.quantity + quantity, product.stock || 99) } : i)) };
          return { items: [...s.items, { key, product, quantity, color }] };
        }),
      setQuantity: (key, quantity) =>
        set((s) => ({ items: quantity <= 0 ? s.items.filter((i) => i.key !== key) : s.items.map((i) => (i.key === key ? { ...i, quantity } : i)) })),
      remove: (key) => set((s) => ({ items: s.items.filter((i) => i.key !== key) })),
      clear: () => set({ items: [] }),
    }),
    { name: 'aldinaldin-cart', storage: persistStorage },
  ),
);

/** API'deki hesapla aynı: aynı gün kurye sabit ücret; standart kargo 500₺ üstü / hepsi ücretsiz kargolu ise bedava */
export function cartTotals(items: CartItem[], shipping: 'standard' | 'sameDay' = 'standard') {
  const subTotal = items.reduce((t, i) => t + i.product.price * i.quantity, 0);
  const allFree = items.length > 0 && items.every((i) => i.product.freeShipping);
  const standardFee = allFree || subTotal >= FREE_SHIPPING_LIMIT ? 0 : STANDARD_FEE;
  const shippingFee = items.length === 0 ? 0 : shipping === 'sameDay' ? SAME_DAY_FEE : standardFee;
  return { subTotal, shippingFee, standardFee, total: subTotal + shippingFee, count: items.reduce((n, i) => n + i.quantity, 0) };
}
