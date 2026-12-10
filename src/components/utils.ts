import { DURATION_DAYS, DurationOption, Order, OrderStatus, PlanOption } from './types';

let durationTable: Record<string, number | null> = { ...DURATION_DAYS };

/** Keep the warranty math in sync with the durations set in Settings. */
export function setDurationTable(list: DurationOption[]): void {
  const next: Record<string, number | null> = {};
  list.forEach((d) => {
    next[d.name] = d.days;
  });
  durationTable = next;
}

/** Day-count for an order: its own snapshot first, then Settings, then built-in defaults. */
export function durationDaysFor(order: Order): number | null | undefined {
  if (order.durasiDays !== undefined) return order.durasiDays;
  if (order.durasi in durationTable) return durationTable[order.durasi];
  return DURATION_DAYS[order.durasi];
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatRupiah(n: number): string {
  return 'Rp' + Math.round(n).toLocaleString('id-ID');
}

export function getOrderStatus(order: Order, today: Date = new Date()): OrderStatus {
  const days = durationDaysFor(order);
  if (days === null || days === undefined) return 'active';
  const expiry = addDays(new Date(order.tanggal), days);
  const diffDays = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return 'expired';
  if (diffDays <= 2) return 'soon';
  return 'active';
}

export function getExpiryDate(order: Order): Date | null {
  const days = durationDaysFor(order);
  if (days === null || days === undefined) return null;
  return addDays(new Date(order.tanggal), days);
}

export function statusLabel(status: OrderStatus): string {
  if (status === 'active') return 'Active';
  if (status === 'soon') return 'Soon';
  return 'Expired';
}

export function statusColors(status: OrderStatus): { fg: string; bg: string } {
  if (status === 'active') return { fg: 'var(--rk-green)', bg: 'var(--rk-green-bg)' };
  if (status === 'soon') return { fg: 'var(--rk-orange)', bg: 'var(--rk-orange-bg)' };
  return { fg: 'var(--rk-red)', bg: 'var(--rk-red-bg)' };
}

export function genId(): string {
  return 'o_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

/** Warranty is on unless it was switched off for this order. */
export function hasWarranty(o: Order): boolean {
  return o.warranty !== false;
}

/** Plans offered for an Aplikasi: its own plans first, then the shared ones it doesn't override. */
export function plansForApp(plans: PlanOption[], app: string): PlanOption[] {
  const own = plans.filter((p) => p.app && p.app === app);
  const shared = plans.filter((p) => !p.app && !own.some((o) => o.name === p.name));
  return [...own, ...shared];
}
