// API DTO'ları (AldinAldinAPI/Core/AldinAldinAPI.Application/DTOs/Dtos.cs ile birebir)

export type UserRole = 'buyer' | 'seller' | 'admin';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
}

export interface AuthResponse {
  token: string;
  expiration: string;
  refreshToken: string;
  user: User;
}

export type ProductStatus = 'Yayında' | 'Kritik Stok' | 'Tükeniyor' | 'Taslak' | 'Arşivlendi';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  sku: string;
  /** Ana kategori */
  category: string;
  /** Alt kategori (eski ürünlerde boş olabilir) */
  subCategory?: string | null;
  price: number;
  oldPrice?: number | null;
  rating: number;
  reviewCount: number;
  /** Kapak görseli */
  image: string;
  /** Tüm görseller, ilki kapak (en fazla 3) */
  images?: string[];
  stock: number;
  status: ProductStatus;
  freeShipping: boolean;
  shipsToday: boolean;
  description: string;
  sellerId: string;
  sellerName: string;
  colors: ProductColor[];
  specs: { label: string; value: string }[];
  /** Fiyat/stok/satıcı alanlarının ait olduğu satıcı teklifi; sepete eklenen budur */
  listingId?: string | null;
  /** Yayındaki teklif sayısı ve teklifler (öne çıkma sırasıyla) */
  offerCount?: number;
  offers?: Offer[];
}

/** Bir satıcının ürün için teklifi */
export interface Offer {
  listingId: string;
  sellerId: string;
  sellerName: string;
  sellerRating: number;
  price: number;
  oldPrice?: number | null;
  stock: number;
  freeShipping: boolean;
  shipsToday: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
  reply?: string | null;
}

export type OrderStatus = 'Hazırlanıyor' | 'Kargoda' | 'Teslim Edildi' | 'İptal';

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  quantity: number;
  unitPrice: number;
  listingId?: string;
  sellerName?: string | null;
  /** Kalemin paketinin durumu */
  status?: OrderStatus;
}

export interface TrackingEvent {
  title: string;
  date: string;
  location: string;
}

export interface Order {
  orderNo: string;
  date: string;
  customerName: string;
  customerEmail: string;
  address: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  estimatedDelivery?: string | null;
  deliveredAt?: string | null;
  /** Tek paketli siparişte o paketin kargo bilgisi; çok satıcılıda boş (bkz. shipments) */
  cargoCompany?: string | null;
  trackingNo?: string | null;
  trackingEvents: TrackingEvent[];
  /** Satıcı başına paketler */
  shipments?: Shipment[];
}

/** Siparişin bir satıcıya düşen paketi */
export interface Shipment {
  id: string;
  sellerId: string;
  sellerName: string;
  status: OrderStatus;
  cargoCompany?: string | null;
  trackingNo?: string | null;
  deliveredAt?: string | null;
  items: OrderItem[];
}

export type AddressType = 'Ev' | 'İş' | 'Diğer';

export interface Address {
  id: string;
  type: AddressType;
  title: string;
  fullName: string;
  phone: string;
  city: string;
  district: string;
  postalCode?: string | null;
  line: string;
  isDefault: boolean;
}

export interface SavedCard {
  id: string;
  holder: string;
  last4: string;
  brand: 'Visa' | 'Mastercard' | 'Troy' | string;
  expiry: string;
  isDefault: boolean;
}

export interface City {
  id: string;
  plateCode: number;
  name: string;
}

export interface District {
  id: string;
  name: string;
}

export type ShippingOption = 'standard' | 'sameDay';

/** API hata gövdesi: { message, errors: { alan: [mesajlar] } } */
export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}

export type ReturnReason = 'Hasarlı ürün' | 'Yanlış ürün' | 'Beklentimi karşılamadı' | 'Beden / renk uymadı' | 'Diğer';
export type ReturnStatus = 'Talep Alındı' | 'Onaylandı' | 'Reddedildi' | 'İade Edildi';

/** API ReturnRequestDto */
export interface ReturnRequest {
  id: string;
  orderNo: string;
  productId: string;
  productName: string;
  image: string;
  customerName: string;
  reason: ReturnReason;
  note?: string | null;
  amount: number;
  status: ReturnStatus;
  createdAt: string;
}

/** API PagedResult: items = istenen sayfa, total = filtreye uyan toplam */
export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  /** sekme sayıları; yorumlarda yıldız dağılımı ("5".."1") ve "Tümü" */
  counts?: Record<string, number> | null;
  /** yorumlar: ortalama puan */
  average?: number | null;
}

export interface FacetCount {
  name: string;
  count: number;
}

/** API CatalogFacetsDto: filtre seçenekleri ve ürün sayıları */
export interface CatalogFacets {
  total: number;
  categories: FacetCount[];
  subCategories: FacetCount[];
  brands: FacetCount[];
}

/** API GET /products sorgu parametreleri: filtreleme, sıralama ve sayfalama sunucuda */
export interface CatalogParams {
  /** ana kategori ya da alt kategori adı */
  category?: string;
  search?: string;
  brands?: string[];
  minPrice?: number;
  maxPrice?: number;
  freeShipping?: boolean;
  inStock?: boolean;
  sort?: 'priceAsc' | 'priceDesc' | 'mostReviewed';
  page?: number;
  pageSize?: number;
}
