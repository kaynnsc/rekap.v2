import React, { useMemo } from 'react';
import { Order } from '../types';
import { addDays, getExpiryDate, getOrderStatus, hasWarranty } from '../utils';
import { colors } from '../styleTokens';
import Sheet from './Sheet';

export interface NotificationItem {
  id: string;
  orderId: string;
  status: 'soon' | 'expired';
  title: string;
  sub: string;
  time: string;
}

export function buildNotifications(orders: Order[]): NotificationItem[] {
  const today = new Date();
  const list: NotificationItem[] = [];
  orders.forEach((o) => {
    const status = getOrderStatus(o, today);
    if ((status !== 'soon' && status !== 'expired') || !hasWarranty(o)) return;
    const expiry = getExpiryDate(o);
    const diffDays = expiry ? Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)) : 0;
    if (status === 'expired') {
      list.push({
        id: 'n_' + o.id,
        orderId: o.id,
        status,
        title: 'Warranty expired',
        sub: `${o.customer} — ${o.kode} (${o.durasi})`,
        time: `${Math.abs(diffDays)}d ago`,
      });
    } else {
      list.push({
        id: 'n_' + o.id,
        orderId: o.id,
        status,
        title: 'Warranty expiring soon',
        sub: `${o.customer} — ${o.kode} · ${diffDays} day(s) left`,
        time: 'today',
      });
    }
  });
  return list;
}

interface NotificationsSheetProps {
  open: boolean;
  onClose: () => void;
  orders: Order[];
  readIds: Set<string>;
  onOpenOrder: (id: string) => void;
}

export const NotificationsSheet: React.FC<NotificationsSheetProps> = ({ open, onClose, orders, readIds, onOpenOrder }) => {
  const list = useMemo(() => buildNotifications(orders), [orders]);

  return (
    <Sheet open={open} onClose={onClose}>
      <h2 style={{ fontSize: 19, fontWeight: 700, margin: '0 0 4px 0', color: colors.label }}>Notifications</h2>
      <div style={{ fontSize: 13, color: colors.subLabel, marginBottom: 14 }}>
        {list.length ? `${list.length} warranty alert(s)` : 'Tidak ada notifikasi'}
      </div>
      {list.length === 0 ? (
        <div style={{ padding: '20px 4px', color: colors.subLabel, fontSize: 14 }}>Semua order masih aman.</div>
      ) : (
        list.map((n) => {
          const unread = !readIds.has(n.id);
          const fg = n.status === 'expired' ? colors.red : colors.orange;
          const bg = n.status === 'expired' ? colors.redBg : colors.orangeBg;
          return (
            <div
              key={n.id}
              onClick={() => {
                onClose();
                onOpenOrder(n.orderId);
              }}
              style={{
                display: 'flex',
                gap: 12,
                padding: '12px 4px',
                borderBottom: `1px solid ${colors.sep}`,
                alignItems: 'flex-start',
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: 2,
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ stroke: fg }} strokeWidth="2">
                  <path d="M12 2l8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z" strokeLinecap="round" strokeLinejoin="round" />
                  {n.status === 'expired' ? (
                    <path d="M9.5 9.5l5 5M14.5 9.5l-5 5" strokeLinecap="round" />
                  ) : (
                    <path d="M12 8v4M12 15.5h.01" strokeLinecap="round" />
                  )}
                </svg>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14.5, fontWeight: unread ? 700 : 500, color: colors.label }}>{n.title}</div>
                <div style={{ fontSize: 12.5, color: colors.subLabel, marginTop: 2 }}>{n.sub}</div>
              </div>
              <div style={{ fontSize: 11, color: colors.subLabel, flexShrink: 0, marginTop: 2 }}>{n.time}</div>
              {unread && <div style={{ width: 8, height: 8, borderRadius: '50%', background: colors.blue, flexShrink: 0, marginTop: 6 }} />}
            </div>
          );
        })
      )}
    </Sheet>
  );
};

export default NotificationsSheet;
