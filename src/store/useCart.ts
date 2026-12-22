import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { cartApi, type CartLine, type ServerCart } from '@/api/endpoints';
import { errorMessage } from '@/api/client';
import { queryKeys } from '@/api/queries';
import { toast } from '@/lib/toast';
import { useAuthStore } from './auth';
import { useCartStore, type CartItem } from './cart';

const keyOf = (productId: string, color?: string | null) => `${productId}:${color ?? ''}`;

export const toCartItems = (cart?: ServerCart): CartItem[] =>
  (cart?.items ?? []).map(({ product, color, quantity }) => ({
    key: keyOf(product.id, color),
    product,
    quantity,
    color: color ?? undefined,
  }));

/** Giriş yapmış alıcı mı: sepeti sunucuda (Redis) tutulur, web ile ortaktır */
const useIsServerCart = () => useAuthStore((s) => s.status === 'authenticated' && s.user?.role === 'buyer');

export const useServerCart = () =>
  useQuery({ queryKey: queryKeys.cart, queryFn: cartApi.get, enabled: useIsServerCart() });

/**
 * Sepet facade'ı: alıcı girişliyse sunucu sepeti, misafirse cihazdaki sepet.
 * Ekranlar hangi sepetin kullanıldığını bilmez.
 */
export function useCart() {
  const isServer = useIsServerCart();
  const local = useCartStore();
  const server = useServerCart();
  const qc = useQueryClient();

  const mutation = useMutation({
    mutationFn: (action: () => Promise<ServerCart>) => action(),
    onSuccess: (cart) => qc.setQueryData(queryKeys.cart, cart),
    onError: (e) => toast.error('Sepet güncellenemedi', errorMessage(e)),
  });
  const run = (action: () => Promise<ServerCart>) => mutation.mutateAsync(action).then(() => undefined, () => undefined);

  const serverItems = useMemo(() => toCartItems(server.data), [server.data]);
  const items = isServer ? serverItems : local.items;
  const find = (key: string) => items.find((i) => i.key === key);

  return {
    items,
    loading: isServer && server.isLoading,
    add: (product: CartItem['product'], quantity = 1, color?: string) =>
      isServer ? run(() => cartApi.add({ productId: product.id, quantity, color })) : (local.add(product, quantity, color), Promise.resolve()),
    /** Birden çok ürün (ör. "tekrar sipariş ver"): sunucuda tek istekte birleştirilir */
    addMany: (lines: { product: CartItem['product']; quantity: number; color?: string }[]) =>
      isServer
        ? run(() => cartApi.merge(lines.map((l): CartLine => ({ productId: l.product.id, quantity: l.quantity, color: l.color }))))
        : (lines.forEach((l) => local.add(l.product, l.quantity, l.color)), Promise.resolve()),
    setQuantity: (key: string, quantity: number) => {
      const item = find(key);
      if (!item) return Promise.resolve();
      return isServer
        ? run(() => cartApi.update({ productId: item.product.id, quantity: Math.max(0, quantity), color: item.color }))
        : (local.setQuantity(key, quantity), Promise.resolve());
    },
    remove: (key: string) => {
      const item = find(key);
      if (!item) return Promise.resolve();
      return isServer ? run(() => cartApi.remove(item.product.id, item.color)) : (local.remove(key), Promise.resolve());
    },
    /** Sipariş sonrası: sunucu sepetini API boşaltır, burada yalnızca yenilenir */
    clear: () => (isServer ? qc.invalidateQueries({ queryKey: queryKeys.cart }) : (local.clear(), Promise.resolve())),
  };
}

export function useCartCount() {
  const isServer = useIsServerCart();
  const localCount = useCartStore((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  const server = useServerCart();
  return isServer ? (server.data?.count ?? 0) : localCount;
}
