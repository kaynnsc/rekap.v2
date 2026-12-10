import React from 'react';
import { Order, OrderStatus } from '../types';
import { durationDaysFor, formatDate, formatRupiah, getExpiryDate, hasWarranty, statusColors } from '../utils';
import { colors } from '../styleTokens';

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the textarea fallback
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function contactUrl(contact: string): string | null {
  const c = contact.trim();
  if (!c) return null;
  if (/^https?:\/\//i.test(c)) return c;
  if (/^wa\.me\//i.test(c)) return 'https://' + c;
  const digits = c.replace(/[^0-9]/g, '');
  if (digits.length >= 8) return 'https://wa.me/' + digits.replace(/^0/, '62');
  return null;
}

export const CopyIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" style={{ stroke: colors.blue }} strokeWidth="2">
    <rect x="9" y="9" width="12" height="12" rx="2" />
    <path d="M5 15V5a2 2 0 0 1 2-2h10" strokeLinecap="round" />
  </svg>
);
export const EyeIcon: React.FC<{ off?: boolean }> = ({ off }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ stroke: colors.blue }} strokeWidth="2">
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" strokeLinejoin="round" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M4 4l16 16" strokeLinecap="round" />}
  </svg>
);

export const IconButton: React.FC<{ label: string; onClick: () => void; children: React.ReactNode }> = ({
  label,
  onClick,
  children,
}) => (
  <button
    aria-label={label}
    title={label}
    onClick={onClick}
    style={{
      width: 30,
      height: 30,
      borderRadius: 8,
      border: 'none',
      background: colors.blueBg,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      flexShrink: 0,
    }}
  >
    {children}
  </button>
);

export const DetailGroup: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div style={{ marginTop: 18 }}>
    <div style={{ fontSize: 13, fontWeight: 600, color: colors.subLabel, margin: '0 4px 7px 4px' }}>{title}</div>
    <div className="rk-glass-inner" style={{ background: colors.card, borderRadius: 16, overflow: 'hidden' }}>
      {children}
    </div>
  </div>
);

export const DetailRow: React.FC<{ label: string; children: React.ReactNode; last?: boolean }> = ({
  label,
  children,
  last,
}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      minHeight: 46,
      padding: '8px 14px',
      borderBottom: last ? 'none' : `1px solid ${colors.sep}`,
    }}
  >
    <span style={{ fontSize: 15, color: colors.subLabel, flexShrink: 0 }}>{label}</span>
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        minWidth: 0,
        fontSize: 15,
        fontWeight: 500,
        color: colors.label,
        textAlign: 'right',
      }}
    >
      {children}
    </div>
  </div>
);

export const WarrantyCard: React.FC<{ order: Order; status: OrderStatus }> = ({ order, status }) => {
  const days = durationDaysFor(order);
  const expiry = getExpiryDate(order);
  const { fg, bg } = statusColors(status);
  const start = new Date(order.tanggal);
  const now = new Date();

  if (!hasWarranty(order)) {
    return (
      <div className="rk-glass-inner" style={{ background: colors.card, borderRadius: 18, padding: 16, marginTop: 16 }}>
        <div style={{ fontSize: 13, color: colors.subLabel, fontWeight: 600 }}>Garansi</div>
        <div style={{ fontSize: 20, fontWeight: 700, color: colors.subLabel, marginTop: 4 }}>Tidak aktif</div>
        <div style={{ fontSize: 13, color: colors.subLabel, marginTop: 2 }}>
          {expiry ? `Masa akun s/d ${formatDate(expiry)}` : `Mulai ${formatDate(start)} · tanpa batas`}
        </div>
      </div>
    );
  }

  if (days === null || days === undefined || !expiry) {
    return (
      <div className="rk-glass-inner" style={{ background: colors.card, borderRadius: 18, padding: 16, marginTop: 16 }}>
        <div style={{ fontSize: 13, color: colors.subLabel, fontWeight: 600 }}>Garansi</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: colors.label, marginTop: 4 }}>Lifetime</div>
        <div style={{ fontSize: 13, color: colors.subLabel, marginTop: 2 }}>
          Mulai {formatDate(start)} · tidak ada masa berlaku
        </div>
      </div>
    );
  }

  const msDay = 1000 * 60 * 60 * 24;
  const left = Math.ceil((expiry.getTime() - now.getTime()) / msDay);
  const elapsed = Math.min(1, Math.max(0, (now.getTime() - start.getTime()) / (days * msDay)));
  const headline = left < 0 ? `Lewat ${Math.abs(left)} hari` : left === 0 ? 'Berakhir hari ini' : `${left} hari lagi`;

  return (
    <div className="rk-glass-inner" style={{ background: colors.card, borderRadius: 18, padding: 16, marginTop: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
        <div>
          <div style={{ fontSize: 13, color: colors.subLabel, fontWeight: 600 }}>Garansi</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: fg, marginTop: 4 }}>{headline}</div>
        </div>
        <div style={{ fontSize: 13, color: colors.subLabel, textAlign: 'right' }}>
          s/d <span style={{ color: colors.label, fontWeight: 600 }}>{formatDate(expiry)}</span>
        </div>
      </div>
      <div style={{ height: 6, background: bg, borderRadius: 3, marginTop: 12, overflow: 'hidden' }}>
        <div className="rk-grow" style={{ width: `${Math.round(elapsed * 100)}%`, height: '100%', background: fg, borderRadius: 3 }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: colors.subLabel, marginTop: 6 }}>
        <span>{formatDate(start)}</span>
        <span>{order.durasi}</span>
      </div>
    </div>
  );
};

export const PriceSummary: React.FC<{ jual: number; beli: number }> = ({ jual, beli }) => {
  const gain = jual - beli;
  const margin = jual > 0 ? Math.round((gain / jual) * 100) : 0;
  const cell = (label: string, value: string, color: string, strong?: boolean) => (
    <div style={{ flex: 1, minWidth: 0, padding: '12px 10px' }}>
      <div style={{ fontSize: 12, color: colors.subLabel, fontWeight: 500 }}>{label}</div>
      <div
        style={{
          fontSize: strong ? 17 : 15,
          fontWeight: strong ? 700 : 600,
          color,
          marginTop: 3,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {value}
      </div>
    </div>
  );
  return (
    <div className="rk-glass-inner" style={{ background: colors.card, borderRadius: 18, marginTop: 12, display: 'flex', alignItems: 'stretch' }}>
      {cell('Harga Jual', formatRupiah(jual), colors.label)}
      <div style={{ width: 1, background: colors.sep, margin: '10px 0' }} />
      {cell('Harga Beli', formatRupiah(beli), colors.label)}
      <div style={{ width: 1, background: colors.sep, margin: '10px 0' }} />
      <div style={{ flex: 1.15, minWidth: 0 }}>
        {cell(`Untung · ${margin}%`, formatRupiah(gain), gain >= 0 ? colors.green : colors.red, true)}
      </div>
    </div>
  );
};
