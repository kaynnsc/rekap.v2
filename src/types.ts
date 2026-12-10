export interface FHAdmin {
  name: string;
  contact: string; // WhatsApp number or link
}

export interface FirstHand {
  name: string;
  admins: FHAdmin[];
}

export interface PlanOption {
  name: string;
  subs: string[]; // sub categories, e.g. Premium -> Sharing / Private
  app?: string; // the Aplikasi this plan belongs to; empty = shown for every Aplikasi
}

export interface DurationOption {
  name: string;
  days: number | null; // null = no expiry (Lifetime)
}

export interface Order {
  id: string;
  customer: string;
  kode: string; // platform, e.g. Netflix, Spotify
  keterangan: string; // short note on the order
  aplikasi: string; // category, e.g. Streaming, Musik
  plan: string;
  planSub?: string; // sub category of the plan
  durasi: string; // duration label
  durasiDays?: number | null; // day-count snapshot; null = no expiry
  tanggal: string; // order date, ISO string
  hargaJual: number; // sell price
  hargaBeli: number; // cost price
  delivered?: boolean; // old field, no longer shown
  warranty?: boolean; // false = sold without warranty; missing = warranty active
  akun: string; // account data (email/username)
  akunPassword: string;
  firsthand: string; // supplier name
  fhAdmin?: string; // admin at that supplier
  contactFh: string; // that admin's contact
  catatan: string; // notes
}

export interface AppSettings {
  kode: string[];
  aplikasi: string[];
  plan: PlanOption[];
  durasi: DurationOption[];
  firsthand: FirstHand[];
  adminPassword: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  kode: ['Netflix', 'Spotify', 'Disney+', 'ChatGPT', 'Canva', 'YouTube', 'HBO Max', 'Amazon Prime'],
  aplikasi: ['Streaming', 'Musik', 'AI Tools', 'Desain', 'Produktivitas'],
  plan: [
    { name: 'Basic', subs: [] },
    { name: 'Premium', subs: ['Sharing', 'Private'] },
    { name: 'Family', subs: ['Head', 'Member'] },
    { name: 'Pro', subs: [] },
  ],
  durasi: [
    { name: '1 Bulan', days: 30 },
    { name: '3 Bulan', days: 90 },
    { name: '6 Bulan', days: 180 },
    { name: '1 Tahun', days: 365 },
    { name: 'Lifetime', days: null },
  ],
  firsthand: [
    {
      name: 'First Hand A',
      admins: [
        { name: 'Admin A', contact: '6281111111' },
        { name: 'Admin B', contact: '6281111112' },
      ],
    },
    { name: 'First Hand B', admins: [{ name: 'Admin', contact: '6282222222' }] },
  ],
  adminPassword: '',
};

export const DURATION_DAYS: Record<string, number | null> = {
  '1 Bulan': 30,
  '3 Bulan': 90,
  '6 Bulan': 180,
  '1 Tahun': 365,
  Lifetime: null,
};

export type OrderStatus = 'active' | 'soon' | 'expired';

export type TabKey = 'dashboard' | 'orders' | 'add' | 'settings';
