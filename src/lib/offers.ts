import type { Offer, Product } from '@/api/types';

/** Ürünü seçilen satıcı teklifinin fiyat, stok ve satıcı bilgileriyle döner */
export const withOffer = (p: Product, o: Offer): Product => ({
  ...p,
  listingId: o.listingId,
  sellerId: o.sellerId,
  sellerName: o.sellerName,
  price: o.price,
  oldPrice: o.oldPrice ?? null,
  stock: o.stock,
  freeShipping: o.freeShipping,
  shipsToday: o.shipsToday,
});
