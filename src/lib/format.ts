const price = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 });

/** ₺1.299 / ₺449,9 */
export const formatPrice = (value: number) => `₺${price.format(value)}`;

const date = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
const dayMonth = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long' });
const time = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' });

/** 11 Aralık 2026 */
export const formatDate = (iso?: string | null) => (iso ? date.format(new Date(iso)) : '');

/** 12 Aralık, 09:40 */
export const formatDateTime = (iso?: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  return `${dayMonth.format(d)}, ${time.format(d)}`;
};

/** "Yarın, 13 Aralık" / "Bugün" / "13 Aralık 2026" */
export const formatRelativeDay = (iso?: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  const today = new Date();
  const diff = Math.round((new Date(d.toDateString()).getTime() - new Date(today.toDateString()).getTime()) / 86_400_000);
  if (diff === 0) return `Bugün, ${dayMonth.format(d)}`;
  if (diff === 1) return `Yarın, ${dayMonth.format(d)}`;
  return date.format(d);
};

export const initials = (fullName: string) =>
  fullName
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0]!.toLocaleUpperCase('tr-TR'))
    .slice(0, 2)
    .join('');

/** 05321234567 -> +90 532 123 45 67 */
export const formatPhone = (phone: string) => {
  const d = phone.replace(/\D/g, '').replace(/^(90|0)/, '');
  return d.length === 10 ? `+90 ${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 8)} ${d.slice(8)}` : phone;
};
