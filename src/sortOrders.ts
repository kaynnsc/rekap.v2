import { Order } from './types';
import { getExpiryDate } from './utils';

export type SortKey = 'newest' | 'oldest' | 'expiry' | 'profit' | 'name';

export const SORT_OPTIONS: { key: SortKey; label: string; hint: string }[] = [
  { key: 'newest', label: 'Terbaru', hint: 'Tanggal order terbaru dulu' },
  { key: 'oldest', label: 'Terlama', hint: 'Tanggal order terlama dulu' },
  { key: 'expiry', label: 'Segera habis', hint: 'Garansi yang paling dekat berakhir dulu' },
  { key: 'profit', label: 'Untung tertinggi', hint: 'Keuntungan terbesar dulu' },
  { key: 'name', label: 'Nama A–Z', hint: 'Urut nama customer' },
];

export function sortLabel(key: SortKey): string {
  return SORT_OPTIONS.find((o) => o.key === key)?.label ?? 'Terbaru';
}

const time = (o: Order) => new Date(o.tanggal).getTime();

export function sortOrders(list: Order[], key: SortKey): Order[] {
  const out = [...list];
  switch (key) {
    case 'oldest':
      return out.sort((a, b) => time(a) - time(b));
    case 'expiry':
      // Lifetime orders (no expiry) go last.
      return out.sort((a, b) => {
        const ea = getExpiryDate(a)?.getTime() ?? Number.POSITIVE_INFINITY;
        const eb = getExpiryDate(b)?.getTime() ?? Number.POSITIVE_INFINITY;
        return ea === eb ? time(b) - time(a) : ea - eb;
      });
    case 'profit':
      return out.sort((a, b) => b.hargaJual - b.hargaBeli - (a.hargaJual - a.hargaBeli) || time(b) - time(a));
    case 'name':
      return out.sort((a, b) => a.customer.localeCompare(b.customer, 'id', { sensitivity: 'base' }));
    case 'newest':
    default:
      return out.sort((a, b) => time(b) - time(a));
  }
}
