import { useEffect, useState } from 'react';
import { AppSettings, Order } from '../types';
import { loadOrders, loadSettings } from '../storage';
import { setDurationTable } from '../utils';

export const DENIED = 'permission-denied';

/** Loads orders and settings once, and keeps the warranty math in sync with Settings → Durasi. */
export function useRekapData() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);

  if (settings) setDurationTable(settings.durasi);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [s, o] = await Promise.all([loadSettings(), loadOrders()]);
        if (cancelled) return;
        setSettings(s);
        setOrders(o);
      } catch (e) {
        if (cancelled) return;
        const code = (e as { code?: string })?.code;
        setLoadError(code === DENIED ? DENIED : 'Gagal memuat data. Periksa koneksi dan coba lagi.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { loading, loadError, settings, setSettings, orders, setOrders };
}
