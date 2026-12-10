import React, { useMemo } from 'react';
import { Order, OrderStatus } from '../types';
import { formatDate, formatRupiah, getExpiryDate, getOrderStatus, hasWarranty, statusColors, statusLabel } from '../utils';
import { colors } from '../styleTokens';
import { Group, Pill, SectionLabel } from './shared';
import TopBar from './TopBar';
import DashboardStats from './DashboardStats';

const BellIcon = () => (
  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke={colors.label} strokeWidth="2">
    <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const GearIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={colors.blue} strokeWidth="2">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15 1.65 1.65 0 0 0 3.17 14H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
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
        title="Dashboard"
        leftSlot={
          <div
            onClick={onOpenNotifications}
            style={{ position: 'relative', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
          >
            <BellIcon />
            {unreadNotifications > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: -5,
                  right: -7,
                  background: colors.red,
                  color: '#fff',
                  fontSize: 10,
                  fontWeight: 700,
                  borderRadius: 10,
                  minWidth: 16,
                  height: 16,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 3px',
                  border: `1.5px solid ${colors.bg}`,
                }}
              >
                {unreadNotifications > 9 ? '9+' : unreadNotifications}
              </span>
            )}
          </div>
        }
        rightSlot={
          <div onClick={onOpenSettings} style={{ cursor: 'pointer', display: 'flex' }}>
            <GearIcon />
          </div>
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
