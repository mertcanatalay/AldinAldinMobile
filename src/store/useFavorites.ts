import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { favoriteApi } from '@/api/endpoints';
import type { Product } from '@/api/types';
import { toast } from '@/lib/toast';
import { errorMessage } from '@/api/client';
import { useAuthStore } from './auth';
import { useFavoritesStore, type FavProduct } from './favorites';

const KEY = ['favorites'] as const;
const useIsServer = () => useAuthStore((s) => s.status === 'authenticated' && s.user?.role === 'buyer');

/** Favoriler: alıcı girişliyse hesapta (web ile ortak), misafirde cihazda */
export function useFavorites() {
  const isServer = useIsServer();
  const local = useFavoritesStore();
  const qc = useQueryClient();
  const server = useQuery({ queryKey: KEY, queryFn: favoriteApi.list, enabled: isServer });

  const toggle = useMutation({
    mutationFn: ({ product, wasFav }: { product: FavProduct; wasFav: boolean }) =>
      wasFav ? favoriteApi.remove(product.id) : favoriteApi.add(product.id),
    // anında göster, hata olursa geri al
    onMutate: async ({ product, wasFav }) => {
      await qc.cancelQueries({ queryKey: KEY });
      const before = qc.getQueryData<Product[]>(KEY);
      qc.setQueryData<FavProduct[]>(KEY, (prev = []) => (wasFav ? prev.filter((p) => p.id !== product.id) : [product, ...prev]));
      return { before };
    },
    onError: (e, _v, ctx) => {
      qc.setQueryData(KEY, ctx?.before);
      toast.error('Favori güncellenemedi', errorMessage(e));
    },
    // fiyat/stok güncel gelsin
    onSettled: () => void qc.invalidateQueries({ queryKey: KEY }),
  });

  const items: FavProduct[] = isServer ? (server.data ?? []) : local.items;

  return {
    items,
    loading: isServer && server.isLoading,
    refetch: isServer ? () => void server.refetch() : undefined,
    refreshing: isServer && server.isRefetching,
    isFavorite: (id: string) => items.some((p) => p.id === id),
    toggle: (product: FavProduct) => {
      const wasFav = items.some((p) => p.id === product.id);
      if (isServer) toggle.mutate({ product, wasFav });
      else local.toggle(product);
    },
  };
}
