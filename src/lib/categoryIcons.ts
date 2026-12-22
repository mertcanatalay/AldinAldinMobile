import type { IconName } from '@/components/ui';

// Tasarımdaki kategori ikonları (API'de ikon alanı yok)
const icons: Record<string, IconName> = {
  elektronik: 'headphones',
  'ev-yasam': 'chair',
  giyim: 'checkroom',
  aksesuar: 'backpack',
  'kozmetik-kisisel-bakim': 'spa',
  'spor-outdoor': 'fitness-center',
  'anne-bebek': 'child-friendly',
  'kitap-muzik-hobi': 'menu-book',
  supermarket: 'local-grocery-store',
  'yapi-market-bahce': 'handyman',
  'pet-shop': 'pets',
  kulaklik: 'headphones',
  saat: 'watch',
  bilgisayar: 'laptop-mac',
  sarj: 'battery-charging-full',
};

export const categoryIcon = (slug: string): IconName =>
  icons[slug] ?? Object.entries(icons).find(([k]) => slug.includes(k))?.[1] ?? 'category';
