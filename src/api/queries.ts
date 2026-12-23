import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth';
import { addressApi, cardApi, catalogApi, locationApi, orderApi, type AddressBody, returnApi } from './endpoints';

export const queryKeys = {
  categories: ['categories'] as const,
  products: (params: { category?: string; search?: string }) => ['products', params] as const,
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

export const useProducts = (params: { category?: string; search?: string } = {}) =>
  useQuery({ queryKey: queryKeys.products(params), queryFn: () => catalogApi.products(params), placeholderData: keepPreviousData });

export const useProduct = (id: string) => useQuery({ queryKey: queryKeys.product(id), queryFn: () => catalogApi.product(id), enabled: !!id });

export const useReviews = (id: string) => useQuery({ queryKey: queryKeys.reviews(id), queryFn: () => catalogApi.reviews(id), enabled: !!id });

// ---- oturum gerektirenler
const useAuthed = () => useAuthStore((s) => s.status === 'authenticated');

export const useOrders = () => useQuery({ queryKey: queryKeys.orders, queryFn: orderApi.mine, enabled: useAuthed() });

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

export const useReturns = () => useQuery({ queryKey: queryKeys.returns, queryFn: returnApi.mine, enabled: useAuthed() });
