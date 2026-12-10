import { collection, deleteDoc, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';
import { getDb } from './firebase';
import { AppSettings, DEFAULT_SETTINGS, DurationOption, FirstHand, Order, PlanOption } from './types';

// Firestore layout (shared by every admin):
//   rekap/settings          one document holding the dropdown lists and admin password
//   rekapOrders/{orderId}   one document per order
// Without Firebase variables the app falls back to this browser's localStorage.
const SETTINGS_DOC = ['rekap', 'settings'] as const;
const ORDERS_COLLECTION = 'rekapOrders';
const LS_ORDERS = 'rekap.orders';
const LS_SETTINGS = 'rekap.settings';

function lsRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function lsWrite(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

export async function loadOrders(): Promise<Order[]> {
  const db = getDb();
  if (!db) return lsRead<Order[]>(LS_ORDERS, []);
  const snap = await getDocs(collection(db, ORDERS_COLLECTION));
  return snap.docs.map((d) => d.data() as Order);
}

export async function saveOrder(order: Order): Promise<void> {
  const db = getDb();
  if (!db) {
    const list = lsRead<Order[]>(LS_ORDERS, []).filter((o) => o.id !== order.id);
    lsWrite(LS_ORDERS, [order, ...list]);
    return;
  }
  // Firestore rejects undefined fields, so strip them first.
  await setDoc(doc(db, ORDERS_COLLECTION, order.id), JSON.parse(JSON.stringify(order)));
}

export async function deleteOrderById(id: string): Promise<void> {
  const db = getDb();
  if (!db) {
    lsWrite(LS_ORDERS, lsRead<Order[]>(LS_ORDERS, []).filter((o) => o.id !== id));
    return;
  }
  await deleteDoc(doc(db, ORDERS_COLLECTION, id));
}

// Older saved settings stored plans as plain strings and First Hand with a
// single contact; convert them to the current shape.
function normalizePlans(raw: unknown): PlanOption[] {
  if (!Array.isArray(raw)) return DEFAULT_SETTINGS.plan;
  return raw
    .map((p: any) =>
      typeof p === 'string'
        ? { name: p, subs: [] }
        : {
            name: String(p?.name ?? ''),
            subs: Array.isArray(p?.subs) ? p.subs.map(String) : [],
            app: typeof p?.app === 'string' && p.app ? p.app : undefined,
          },
    )
    .filter((p) => p.name);
}

function normalizeDurations(raw: unknown): DurationOption[] {
  if (!Array.isArray(raw)) return DEFAULT_SETTINGS.durasi;
  return raw
    .map((d: any) => ({ name: String(d?.name ?? ''), days: typeof d?.days === 'number' ? d.days : null }))
    .filter((d) => d.name);
}

function normalizeFirstHands(raw: unknown): FirstHand[] {
  if (!Array.isArray(raw)) return DEFAULT_SETTINGS.firsthand;
  return raw
    .map((f: any) => {
      const admins = Array.isArray(f?.admins)
        ? f.admins.map((a: any) => ({ name: String(a?.name ?? ''), contact: String(a?.contact ?? '') }))
        : f?.contact
          ? [{ name: 'Admin', contact: String(f.contact) }]
          : [];
      return { name: String(f?.name ?? ''), admins };
    })
    .filter((f) => f.name);
}

function normalizeSettings(parsed: any): AppSettings {
  if (!parsed) return { ...DEFAULT_SETTINGS };
  return {
    kode: Array.isArray(parsed.kode) ? parsed.kode : DEFAULT_SETTINGS.kode,
    aplikasi: Array.isArray(parsed.aplikasi) ? parsed.aplikasi : DEFAULT_SETTINGS.aplikasi,
    plan: normalizePlans(parsed.plan),
    durasi: normalizeDurations(parsed.durasi),
    firsthand: normalizeFirstHands(parsed.firsthand),
    adminPassword: typeof parsed.adminPassword === 'string' ? parsed.adminPassword : '',
  };
}

export async function loadSettings(): Promise<AppSettings> {
  const db = getDb();
  if (!db) return normalizeSettings(lsRead<any>(LS_SETTINGS, null));
  const snap = await getDoc(doc(db, ...SETTINGS_DOC));
  return normalizeSettings(snap.exists() ? snap.data() : null);
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const db = getDb();
  if (!db) {
    lsWrite(LS_SETTINGS, settings);
    return;
  }
  // Logins are handled by Firebase Auth, so the old shared admin password is never stored online.
  const clean: Record<string, unknown> = JSON.parse(JSON.stringify(settings));
  delete clean.adminPassword;
  await setDoc(doc(db, ...SETTINGS_DOC), clean);
}
