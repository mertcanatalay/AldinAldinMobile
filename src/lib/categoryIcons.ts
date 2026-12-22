import type { IconName } from '@/components/ui';

// Tasarımdaki kategori ikonları (API'de ikon alanı yok)
const icons: Record<string, IconName> = {
  elektronik: 'headphones',
  'ev-yasam': 'chair',
  giyim: 'checkroom',
  aksesuar: 'backpack',
  kulaklik: 'headphones',
  saat: 'watch',
  bilgisayar: 'laptop-mac',
  sarj: 'battery-charging-full',
};

export const categoryIcon = (slug: string): IconName =>
  icons[slug] ?? Object.entries(icons).find(([k]) => slug.includes(k))?.[1] ?? 'category';
