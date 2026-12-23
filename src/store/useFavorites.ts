import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { favoriteApi } from '@/api/endpoints';
import { toast } from '@/lib/toast';
import { errorMessage } from '@/api/client';
import { useAuthStore } from './auth';
import { useFavoritesStore, type FavProduct } from './favorites';

/** Kalp ikonları: hesaptaki tüm favori ürün Id'leri */
export const FAVORITE_IDS_KEY = ['favorites', 'ids'] as const;
const LIST_KEY = ['favorites', 'list'] as const;
const PAGE_SIZE = 20;
const useIsServer = () => useAuthStore((s) => s.status === 'authenticated' && s.user?.role === 'buyer');

/**
 * Favoriler: alıcı girişliyse hesapta (web ile ortak), misafirde cihazda.
 * Hesapta: kalpler için yalnızca Id listesi tutulur; Favorilerim ekranı ürünleri sayfa sayfa çeker (useFavoriteList).
 */
export function useFavorites() {
  const isServer = useIsServer();
  const local = useFavoritesStore();
  const qc = useQueryClient();
  const ids = useQuery({ queryKey: FAVORITE_IDS_KEY, queryFn: favoriteApi.ids, enabled: isServer });

  const toggle = useMutation({
    mutationFn: ({ product, wasFav }: { product: FavProduct; wasFav: boolean }) =>
      wasFav ? favoriteApi.remove(product.id) : favoriteApi.add(product.id),
    // kalp anında değişir, hata olursa geri alınır
    onMutate: async ({ product, wasFav }) => {
      await qc.cancelQueries({ queryKey: FAVORITE_IDS_KEY });
      const before = qc.getQueryData<string[]>(FAVORITE_IDS_KEY);
      qc.setQueryData<string[]>(FAVORITE_IDS_KEY, (prev = []) => (wasFav ? prev.filter((id) => id !== product.id) : [product.id, ...prev]));
      return { before };
    },
    onError: (e, _v, ctx) => {
      qc.setQueryData(FAVORITE_IDS_KEY, ctx?.before);
      toast.error('Favori güncellenemedi', errorMessage(e));
    },
    // Favorilerim listesi ve Id'ler sunucudan tazelenir
    onSettled: () => void qc.invalidateQueries({ queryKey: ['favorites'] }),
  });

  const favoriteIds = isServer ? (ids.data ?? []) : local.items.map((p) => p.id);

  return {
    count: favoriteIds.length,
    isFavorite: (id: string) => favoriteIds.includes(id),
    toggle: (product: FavProduct) => {
      const wasFav = favoriteIds.includes(product.id);
      if (isServer) toggle.mutate({ product, wasFav });
      else local.toggle(product);
    },
  };
}

/** Favorilerim ekranı: hesapta sayfalı (kaydırdıkça), misafirde cihazdaki liste */
export function useFavoriteList() {
  const isServer = useIsServer();
  const localItems = useFavoritesStore((s) => s.items);
  const server = useInfiniteQuery({
    queryKey: LIST_KEY,
    queryFn: ({ pageParam }) => favoriteApi.list(pageParam, PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page * last.pageSize < last.total ? last.page + 1 : undefined),
    enabled: isServer,
  });

  if (!isServer) return { items: localItems as FavProduct[], total: localItems.length, loading: false, refreshing: false };
  const items: FavProduct[] = server.data?.pages.flatMap((p) => p.items) ?? [];
  return {
    items,
    total: server.data?.pages[0]?.total ?? 0,
    loading: server.isLoading,
    refreshing: server.isRefetching && !server.isFetchingNextPage,
    refetch: () => void server.refetch(),
    loadMore: () => {
      if (server.hasNextPage && !server.isFetchingNextPage) void server.fetchNextPage();
    },
    loadingMore: server.isFetchingNextPage,
  };
}
