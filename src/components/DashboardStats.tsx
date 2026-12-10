import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { Order, OrderStatus } from '../types';
import { formatRupiah } from '../utils';
import { colors } from '../styleTokens';
import StatCard from './StatCard';
import { useChartColors } from '../theme';
import { SectionLabel } from './shared';

interface DashboardStatsProps {
  orders: Order[];
  today: Date;
  soonCount: number;
  expiredCount: number;
  onGoToOrders: (filter: OrderStatus) => void;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({ orders, today, soonCount, expiredCount, onGoToOrders }) => {
  const cc = useChartColors();
  const keuntungan = orders.reduce((sum, o) => sum + (o.hargaJual - o.hargaBeli), 0);

  const chartData = useMemo(() => {
    const months: { label: string; year: number; month: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      months.push({ label: d.toLocaleDateString('id-ID', { month: 'short' }), year: d.getFullYear(), month: d.getMonth() });
    }
    return months.map((m) => {
      const sum = orders
        .filter((o) => {
          const od = new Date(o.tanggal);
          return od.getFullYear() === m.year && od.getMonth() === m.month;
        })
        .reduce((acc, o) => acc + (o.hargaJual - o.hargaBeli), 0);
      return { name: m.label, keuntungan: sum };
    });
  }, [orders, today]);

  return (
    <>
      <SectionLabel>Ringkasan</SectionLabel>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
        <StatCard
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ stroke: colors.blue }} strokeWidth="2">
              <path d="M5 8h14l-1 12H6L5 8Z" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" strokeLinecap="round" />
            </svg>
          }
          iconBg={colors.blueBg}
          label="Orders"
          value={orders.length}
        />
        <StatCard
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ stroke: colors.green }} strokeWidth="2">
              <rect x="3" y="7" width="18" height="12" rx="2" />
              <path d="M3 10h18M7 15h2" strokeLinecap="round" />
            </svg>
          }
          iconBg={colors.greenBg}
          label="Keuntungan"
          value={formatRupiah(keuntungan)}
        />
        <StatCard
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ stroke: colors.orange }} strokeWidth="2">
              <path d="M12 2l8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M12 8v4" strokeLinecap="round" />
              <circle cx="12" cy="15.5" r="0.7" style={{ fill: colors.orange }} stroke="none" />
            </svg>
          }
          iconBg={colors.orangeBg}
          label="Expiring"
          value={soonCount}
          onClick={() => onGoToOrders('soon')}
        />
        <StatCard
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ stroke: colors.red }} strokeWidth="2">
              <path d="M12 2l8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M9.5 9.5l5 5M14.5 9.5l-5 5" strokeLinecap="round" />
            </svg>
          }
          iconBg={colors.redBg}
          label="Expired"
          value={expiredCount}
          onClick={() => onGoToOrders('expired')}
        />
      </div>

      <div className="rk-glass" style={{ background: colors.card, borderRadius: 20, padding: '16px 10px 10px 4px', marginTop: 10 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: colors.subLabel, marginBottom: 6, marginLeft: 10 }}>
          Keuntungan — 6 bulan terakhir
        </div>
        <div style={{ width: '100%', height: 110 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: cc.subLabel }} />
              <YAxis hide />
              <Tooltip
                formatter={(value: number) => formatRupiah(value)}
                cursor={{ fill: cc.sep }}
                labelStyle={{ color: cc.label, fontSize: 12 }}
                contentStyle={{ borderRadius: 10, border: `1px solid ${cc.sep}`, fontSize: 12, background: cc.card, color: cc.label }}
              />
              <Bar dataKey="keuntungan" fill={cc.blue} radius={[5, 5, 2, 2]} maxBarSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
};

export default DashboardStats;
