import { api } from './client';
import type {
  Address, AuthResponse, Category, City, District, Order, Product, ReturnReason, ReturnRequest, Review, SavedCard, ShippingOption, User, CatalogFacets, CatalogParams, Paged } from './types';

const data = <T,>(p: Promise<{ data: T }>) => p.then((r) => r.data);

export const authApi = {
  login: (email: string, password: string) => data(api.post<AuthResponse>('/auth/login', { email, password })),
  register: (body: { firstName: string; lastName: string; email: string; phone: string; password: string; password2: string }) =>
    data(api.post<AuthResponse>('/auth/register', { ...body, role: 'buyer' })),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
};

export const userApi = {
  me: () => data(api.get<User>('/users/me')),
};

export const catalogApi = {
  categories: () => data(api.get<Category[]>('/categories')),
  /** Sayfalı katalog; brands=A&brands=B olarak gönderilir (ASP.NET List<string>) */
  products: (params: CatalogParams = {}) =>
    data(api.get<Paged<Product>>('/products', { params, paramsSerializer: { indexes: null } })),
  /** Filtre seçenekleri ve sayıları */
  facets: (params: { category?: string; search?: string } = {}) => data(api.get<CatalogFacets>('/products/facets', { params })),
  product: (id: string) => data(api.get<Product>(`/products/${id}`)),
  /** Sayfalı yorumlar (en yeni önce); counts: yıldız dağılımı, average: ortalama */
  reviews: (id: string, page = 1, pageSize = 5) => data(api.get<Paged<Review>>(`/products/${id}/reviews`, { params: { page, pageSize } })),
};

/** API CartDto: alıcının Redis'teki sepeti, ürün bilgisi veritabanından güncel */
export interface ServerCart {
  items: { product: Product; color?: string | null; quantity: number }[];
  count: number;
  subTotal: number;
  standardShippingFee: number;
}
/**
 * Sepet satırı satıcı teklifine bağlıdır (aynı ürün farklı satıcılardan ayrı satırdır).
 * Teklif bilinmiyorsa (ör. favoriler) yalnızca productId gönderilir; API öne çıkan teklifi seçer.
 */
export interface CartLine {
  listingId?: string;
  productId?: string;
  quantity: number;
  color?: string;
}

/** Alıcının favorileri (hesaba bağlı; web ile ortak). Ürünler güncel fiyat/stokla gelir. */
export const favoriteApi = {
  /** Favoriler ekranı (sayfalı, en son eklenen önce) */
  list: (page = 1, pageSize = 20) => data(api.get<Paged<Product>>('/favorites', { params: { page, pageSize } })),
  /** Kalp ikonları: tüm favori ürün Id'leri */
  ids: () => data(api.get<string[]>('/favorites/ids')),
  add: (productId: string) => api.post(`/favorites/${productId}`).then(() => undefined),
  remove: (productId: string) => api.delete(`/favorites/${productId}`).then(() => undefined),
  /** Girişte cihazdaki favorileri hesaba aktarır, güncel favori Id'lerini döner */
  merge: (productIds: string[]) => data(api.post<string[]>('/favorites/merge', { productIds })),
};

export const cartApi = {
  get: () => data(api.get<ServerCart>('/cart')),
  add: (line: CartLine) => data(api.post<ServerCart>('/cart/items', line)),
  /** quantity 0 -> siler */
  update: (line: CartLine) => data(api.put<ServerCart>('/cart/items', line)),
  remove: (listingId: string, color?: string) => data(api.delete<ServerCart>(`/cart/items/${listingId}`, { params: { color } })),
  merge: (items: CartLine[]) => data(api.post<ServerCart>('/cart/merge', { items })),
};

export interface CreateOrderBody {
  addressId: string;
  shipping: ShippingOption;
  items: { listingId?: string; productId?: string; quantity: number; color?: string }[];
}

/** Değerlendirme: yalnızca teslim alınmış ürüne, ürün başına bir kez */
export const reviewApi = {
  create: (productId: string, rating: number, comment: string) =>
    data(api.post<Review>(`/products/${productId}/reviews`, { rating, comment })),
  /** Bu ürüne yorum yazılabilir mi (yazılamıyorsa nedeni) */
  eligibility: (productId: string) =>
    data(api.get<{ canReview: boolean; reason?: string | null }>(`/products/${productId}/reviews/eligibility`)),
};

/** İade: teslim alınmış ürün için, teslimattan sonra 14 gün içinde; ürün başına bir aktif talep */
export const returnApi = {
  /** Sayfalı; orderNo: yalnızca o siparişin talepleri */
  mine: (params: { orderNo?: string; page?: number; pageSize?: number } = {}) => data(api.get<Paged<ReturnRequest>>('/returns/me', { params })),
  create: (body: { orderNo: string; productId: string; listingId?: string; reason: ReturnReason; note?: string }) =>
    data(api.post<ReturnRequest>('/returns', body)),
};

export const orderApi = {
  /** Sayfalı; status: durum metni ya da "Devam Eden"; counts: durum sayıları */
  mine: (params: { status?: string; page?: number; pageSize?: number } = {}) => data(api.get<Paged<Order>>('/orders/me', { params })),
  get: (orderNo: string) => data(api.get<Order>(`/orders/${orderNo}`)),
  create: (body: CreateOrderBody) => data(api.post<{ orderNo: string }>('/orders', body)),
};

export type AddressBody = Omit<Address, 'id'>;

export const addressApi = {
  list: () => data(api.get<Address[]>('/addresses')),
  create: (body: AddressBody) => data(api.post<Address>('/addresses', body)),
  update: (id: string, body: AddressBody) => data(api.put<Address>(`/addresses/${id}`, body)),
  remove: (id: string) => api.delete(`/addresses/${id}`),
};

export const cardApi = {
  list: () => data(api.get<SavedCard[]>('/users/me/cards')),
  // API kart numarasını saklamaz; sadece son 4 hane ve marka tutulur
  add: (body: { holder: string; number: string; expiry: string; cvc: string }) => data(api.post<SavedCard>('/users/me/cards', body)),
};

export const locationApi = {
  cities: () => data(api.get<City[]>('/locations/cities')),
  districts: (plateCode: number) => data(api.get<District[]>(`/locations/cities/${plateCode}/districts`)),
};
