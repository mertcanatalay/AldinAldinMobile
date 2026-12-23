import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth';
import type { CatalogParams } from './types';
import { addressApi, cardApi, catalogApi, locationApi, orderApi, type AddressBody, returnApi } from './endpoints';

export const queryKeys = {
  categories: ['categories'] as const,
  products: (params: CatalogParams) => ['products', params] as const,
  facets: (params: { category?: string; search?: string }) => ['facets', params] as const,
  product: (id: string) => ['product', id] as const,
  reviews: (id: string) => ['reviews', id] as const,
  orders: ['orders'] as const,
  order: (no: string) => ['order', no] as const,
  addresses: ['addresses'] as const,
  cards: ['cards'] as const,
  returns: ['returns'] as const,
  cities: ['cities'] as const,
  districts: (plate: number) => ['districts', plate] as const,
  cart: ['cart'] as const,
};

const STATIC = 24 * 60 * 60 * 1000;   // il/ilçe/kategori nadiren değişir

export const useCategories = () => useQuery({ queryKey: queryKeys.categories, queryFn: catalogApi.categories, staleTime: STATIC });

export const CATALOG_PAGE_SIZE = 20;

/** Katalog: kaydırdıkça sonraki sayfa (fetchNextPage) */
export const useCatalog = (params: Omit<CatalogParams, 'page'> = {}) =>
  useInfiniteQuery({
    queryKey: queryKeys.products(params),
    queryFn: ({ pageParam }) => catalogApi.products({ pageSize: CATALOG_PAGE_SIZE, ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page * last.pageSize < last.total ? last.page + 1 : undefined),
    placeholderData: keepPreviousData,
  });

/** Yalnızca sonuç sayısı (filtre ekranındaki "Ürünleri Göster (n)") */
export const useCatalogCount = (params: Omit<CatalogParams, 'page' | 'pageSize'>) =>
  useQuery({
    queryKey: [...queryKeys.products(params), 'count'],
    queryFn: () => catalogApi.products({ ...params, page: 1, pageSize: 1 }).then((r) => r.total),
    placeholderData: keepPreviousData,
  });

export const useFacets = (params: { category?: string; search?: string } = {}) =>
  useQuery({ queryKey: queryKeys.facets(params), queryFn: () => catalogApi.facets(params), placeholderData: keepPreviousData });

export const useProduct = (id: string) => useQuery({ queryKey: queryKeys.product(id), queryFn: () => catalogApi.product(id), enabled: !!id });

/** Ürün yorumları: "Daha fazla göster" ile sonraki sayfa */
export const useReviews = (id: string) =>
  useInfiniteQuery({
    queryKey: queryKeys.reviews(id),
    queryFn: ({ pageParam }) => catalogApi.reviews(id, pageParam, 5),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page * last.pageSize < last.total ? last.page + 1 : undefined),
    enabled: !!id,
  });

// ---- oturum gerektirenler
const useAuthed = () => useAuthStore((s) => s.status === 'authenticated');

const nextPage = (last: { page: number; pageSize: number; total: number }) => (last.page * last.pageSize < last.total ? last.page + 1 : undefined);

/** Siparişlerim: kaydırdıkça sonraki sayfa. status: durum metni ya da "Devam Eden" */
export const useOrders = (status?: string) =>
  useInfiniteQuery({
    queryKey: [...queryKeys.orders, 'list', status ?? 'Tümü'],
    queryFn: ({ pageParam }) => orderApi.mine({ status, page: pageParam, pageSize: 10 }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    placeholderData: keepPreviousData,
    enabled: useAuthed(),
  });

/** Yalnızca sipariş sayıları (durum bazında): hesap özeti, sekme sayıları */
export const useOrderCounts = () =>
  useQuery({
    queryKey: [...queryKeys.orders, 'counts'],
    queryFn: () => orderApi.mine({ pageSize: 1 }).then((r) => r.counts ?? {}),
    enabled: useAuthed(),
  });

export const useOrder = (orderNo: string) =>
  useQuery({ queryKey: queryKeys.order(orderNo), queryFn: () => orderApi.get(orderNo), enabled: useAuthed() && !!orderNo });

export const useAddresses = () => useQuery({ queryKey: queryKeys.addresses, queryFn: addressApi.list, enabled: useAuthed() });

export const useCards = () => useQuery({ queryKey: queryKeys.cards, queryFn: cardApi.list, enabled: useAuthed() });

export const useCities = () => useQuery({ queryKey: queryKeys.cities, queryFn: locationApi.cities, staleTime: STATIC });

export const useDistricts = (plateCode?: number) =>
  useQuery({
    queryKey: queryKeys.districts(plateCode ?? 0),
    queryFn: () => locationApi.districts(plateCode!),
    enabled: !!plateCode,
    staleTime: STATIC,
  });

export function useSaveAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id?: string; body: AddressBody }) => (id ? addressApi.update(id, body) : addressApi.create(body)),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.addresses }),
  });
}

export function useDeleteAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => addressApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.addresses }),
  });
}

/** İadelerim: "Daha fazla göster" ile sonraki sayfa */
export const useReturns = () =>
  useInfiniteQuery({
    queryKey: [...queryKeys.returns, 'list'],
    queryFn: ({ pageParam }) => returnApi.mine({ page: pageParam, pageSize: 10 }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    enabled: useAuthed(),
  });

/** Sipariş detayı: yalnızca o siparişin iade talepleri */
export const useOrderReturns = (orderNo: string) =>
  useQuery({
    queryKey: [...queryKeys.returns, 'order', orderNo],
    queryFn: () => returnApi.mine({ orderNo, pageSize: 50 }).then((r) => r.items),
    enabled: useAuthed() && !!orderNo,
  });
