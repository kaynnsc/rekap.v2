import React, { useMemo } from 'react';
import { Order, OrderStatus } from '../types';
import { formatDate, formatRupiah, getExpiryDate, getOrderStatus, hasWarranty, statusColors, statusLabel } from '../utils';
import { colors } from '../styleTokens';
import { Group, Pill, SectionLabel } from './shared';
import TopBar, { HeaderButton } from './TopBar';
import DashboardStats from './DashboardStats';

const BellIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const GearIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ stroke: colors.blue }} strokeWidth="2">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15 1.65 1.65 0 0 0 3.17 14H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const NotebookIcon = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" strokeWidth="2" style={{ stroke: colors.blue }} aria-hidden="true">
    <path d="M2 6h4M2 10h4M2 14h4M2 18h4" strokeLinecap="round" />
    <rect x="4" y="2" width="16" height="20" rx="2" />
    <path d="M9.5 8h5M9.5 12h6M9.5 16h4" strokeLinecap="round" />
  </svg>
);

interface DashboardProps {
  orders: Order[];
  onOpenOrder: (id: string) => void;
  onGoToOrders: (filter: OrderStatus) => void;
  unreadNotifications: number;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  orders,
  onOpenOrder,
  onGoToOrders,
  unreadNotifications,
  onOpenNotifications,
  onOpenSettings,
}) => {
  const today = useMemo(() => new Date(), []);

  const soonList = orders.filter((o) => getOrderStatus(o, today) === 'soon');
  const expiredList = orders.filter((o) => getOrderStatus(o, today) === 'expired');
  const recent = useMemo(
    () => [...orders].sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime()).slice(0, 3),
    [orders],
  );

  // Orders sold without warranty don't need warranty reminders.
  const remList = [...soonList, ...expiredList].filter(hasWarranty);

  return (
    <div>
      <TopBar
        title="Rekap"
        icon={<NotebookIcon />}
        leftSlot={
          <HeaderButton label="Notifikasi" onClick={onOpenNotifications} badge={unreadNotifications}>
            <BellIcon />
          </HeaderButton>
        }
      />
      <div style={{ padding: '0 18px 100px 18px' }}>
        <SectionLabel>Reminders</SectionLabel>
        {remList.length === 0 ? (
          <Group>
            <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 15, fontWeight: 600, color: colors.label }}>Aman, tidak ada yang expired</span>
              <span style={{ fontSize: 12.5, color: colors.subLabel }}>Semua order masih aktif</span>
            </div>
          </Group>
        ) : (
          <Group>
            {remList.map((o) => {
              const status = getOrderStatus(o, today);
              const { fg, bg } = statusColors(status);
              const expiry = getExpiryDate(o);
              const sub = status === 'expired' ? `Expired ${expiry ? formatDate(expiry) : ''}` : `Expires ${expiry ? formatDate(expiry) : ''}`;
              return (
                <div
                  key={o.id}
                  className="rk-row"
                  onClick={() => onOpenOrder(o.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 14px',
                    borderBottom: `1px solid ${colors.sep}`,
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ width: 9, height: 9, borderRadius: '50%', background: fg, flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 15,
                        fontWeight: 600,
                        color: colors.label,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {o.customer} — {o.kode}
                    </div>
                    <div style={{ fontSize: 12.5, color: colors.subLabel, marginTop: 1 }}>{sub}</div>
                  </div>
                  <Pill label={statusLabel(status)} fg={fg} bg={bg} />
                </div>
              );
            })}
          </Group>
        )}

        <SectionLabel>Order terbaru</SectionLabel>
        <Group>
          {recent.length === 0 ? (
            <div style={{ padding: 14, fontSize: 14, color: colors.subLabel }}>Belum ada order.</div>
          ) : (
            recent.map((o) => {
              const gain = o.hargaJual - o.hargaBeli;
              return (
                <div
                  key={o.id}
                  className="rk-row"
                  onClick={() => onOpenOrder(o.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 14px',
                    borderBottom: `1px solid ${colors.sep}`,
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 15,
                        fontWeight: 600,
                        color: colors.label,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {o.customer} — {o.kode}
                    </div>
                    <div style={{ fontSize: 12.5, color: colors.subLabel, marginTop: 1 }}>
                      {formatDate(new Date(o.tanggal))} · {o.durasi}
                    </div>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: colors.green, flexShrink: 0 }}>+{formatRupiah(gain)}</div>
                </div>
              );
            })
          )}
        </Group>

        <DashboardStats
          orders={orders}
          today={today}
          soonCount={soonList.length}
          expiredCount={expiredList.length}
          onGoToOrders={onGoToOrders}
        />
      </div>
    </div>
  );
};

export default Dashboard;
