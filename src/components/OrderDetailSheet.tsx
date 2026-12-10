import React, { useEffect, useState } from 'react';
import { Order } from '../types';
import { formatDate, getOrderStatus, hasWarranty, statusColors, statusLabel } from '../utils';
import { avatarColorFor, colors } from '../styleTokens';
import Sheet from './Sheet';
import { Pill } from './shared';
import {
  CopyIcon,
  DetailGroup,
  DetailRow,
  EyeIcon,
  IconButton,
  PriceSummary,
  WarrantyCard,
  contactUrl,
  copyText,
} from './DetailParts';

interface OrderDetailSheetProps {
  order: Order | null;
  onClose: () => void;
  onEdit: (id: string) => void;
  onToggleWarranty: (id: string, warranty: boolean) => void;
  onDelete: (id: string) => void;
  onToast: (msg: string) => void;
}

const ellipsis: React.CSSProperties = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };

const Toggle: React.FC<{ on: boolean; onClick: () => void; label: string }> = ({ on, onClick, label }) => (
  <button
    role="switch"
    aria-checked={on}
    aria-label={label}
    onClick={onClick}
    style={{
      width: 51,
      height: 31,
      borderRadius: 16,
      border: 'none',
      padding: 0,
      background: on ? '#34C759' : colors.fill,
      position: 'relative',
      cursor: 'pointer',
      transition: 'background 0.2s',
      flexShrink: 0,
    }}
  >
    <span
      style={{
        position: 'absolute',
        top: 2,
        left: on ? 22 : 2,
        width: 27,
        height: 27,
        borderRadius: '50%',
        background: '#fff',
        boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
        transition: 'left 0.2s',
      }}
    />
  </button>
);

export const OrderDetailSheet: React.FC<OrderDetailSheetProps> = ({
  order,
  onClose,
  onEdit,
  onToggleWarranty,
  onDelete,
  onToast,
}) => {
  const [showSecret, setShowSecret] = useState(false);

  useEffect(() => {
    setShowSecret(false);
  }, [order?.id]);

  if (!order) {
    return (
      <Sheet open={false} onClose={onClose}>
        <div />
      </Sheet>
    );
  }

  const status = getOrderStatus(order);
  const { fg, bg } = statusColors(status);
  const secret = order.akunPassword || '';
  const waUrl = contactUrl(order.contactFh || '');
  const planText = order.planSub ? `${order.plan} · ${order.planSub}` : order.plan || '—';

  async function copy(value: string, what: string) {
    const ok = await copyText(value);
    onToast(ok ? `${what} disalin` : 'Tidak bisa menyalin di perangkat ini');
  }

  return (
    <Sheet open={!!order} onClose={onClose} background={colors.bg}>
      {/* Header bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '-4px 0 10px 0' }}>
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', color: colors.blue, fontSize: 16, cursor: 'pointer', padding: 0 }}
        >
          Tutup
        </button>
        <button
          onClick={() => onEdit(order.id)}
          style={{
            background: 'none',
            border: 'none',
            color: colors.blue,
            fontSize: 16,
            fontWeight: 600,
            cursor: 'pointer',
            padding: 0,
          }}
        >
          Edit
        </button>
      </div>

      {/* Identity */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div
          style={{
            width: 54,
            height: 54,
            borderRadius: '50%',
            background: avatarColorFor(order.id),
            color: '#fff',
            fontSize: 22,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {order.customer.charAt(0).toUpperCase()}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: colors.label, letterSpacing: '-0.3px', ...ellipsis }}>
            {order.customer}
          </div>
          <div style={{ fontSize: 14, color: colors.subLabel, marginTop: 2, ...ellipsis }}>
            {order.kode} · {planText}
            {order.aplikasi ? ` · ${order.aplikasi}` : ''}
          </div>
        </div>
        <Pill label={statusLabel(status)} fg={fg} bg={bg} />
      </div>
      {order.keterangan && (
        <div style={{ fontSize: 13.5, color: colors.subLabel, marginTop: 10, lineHeight: 1.45 }}>{order.keterangan}</div>
      )}

      <WarrantyCard order={order} status={status} />
      <PriceSummary jual={order.hargaJual} beli={order.hargaBeli} />

      <DetailGroup title="Akun">
        <DetailRow label="Data Akun">
          <span style={{ ...ellipsis, maxWidth: 170 }}>{order.akun || '—'}</span>
          {order.akun && (
            <IconButton label="Salin data akun" onClick={() => copy(order.akun, 'Data akun')}>
              <CopyIcon />
            </IconButton>
          )}
        </DetailRow>
        <DetailRow label="Password" last>
          <span style={{ fontFamily: showSecret ? 'ui-monospace, Menlo, monospace' : undefined, letterSpacing: showSecret ? 0 : 2, ...ellipsis, maxWidth: 140 }}>
            {secret ? (showSecret ? secret : '••••••••') : '—'}
          </span>
          {secret && (
            <>
              <IconButton label={showSecret ? 'Sembunyikan' : 'Tampilkan'} onClick={() => setShowSecret((s) => !s)}>
                <EyeIcon off={showSecret} />
              </IconButton>
              <IconButton label="Salin password" onClick={() => copy(secret, 'Password')}>
                <CopyIcon />
              </IconButton>
            </>
          )}
        </DetailRow>
      </DetailGroup>

      <DetailGroup title="Order">
        <DetailRow label="Tanggal Order">{formatDate(new Date(order.tanggal))}</DetailRow>
        <DetailRow label="Kode">{order.kode || '—'}</DetailRow>
        <DetailRow label="Aplikasi">{order.aplikasi || '—'}</DetailRow>
        <DetailRow label="Plan">{planText}</DetailRow>
        <DetailRow label="Garansi" last>
          <span style={{ fontSize: 13, color: colors.subLabel }}>{hasWarranty(order) ? 'Aktif' : 'Tidak aktif'}</span>
          <Toggle
            on={hasWarranty(order)}
            label="Garansi aktif"
            onClick={() => onToggleWarranty(order.id, !hasWarranty(order))}
          />
        </DetailRow>
      </DetailGroup>

      <DetailGroup title="First Hand">
        <DetailRow label="Supplier">{order.firsthand || '—'}</DetailRow>
        <DetailRow label="Admin">{order.fhAdmin || '—'}</DetailRow>
        <DetailRow label="Kontak" last>
          {waUrl ? (
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              style={{ color: colors.blue, textDecoration: 'none', fontWeight: 600, ...ellipsis, maxWidth: 190 }}
            >
              {order.contactFh}
            </a>
          ) : (
            <span style={{ ...ellipsis, maxWidth: 190 }}>{order.contactFh || '—'}</span>
          )}
        </DetailRow>
      </DetailGroup>

      {order.catatan && (
        <DetailGroup title="Catatan">
          <div style={{ padding: '12px 14px', fontSize: 15, color: colors.label, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
            {order.catatan}
          </div>
        </DetailGroup>
      )}

      <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
        <button
          onClick={() => onEdit(order.id)}
          style={{
            flex: 1,
            background: colors.blue,
            color: '#fff',
            padding: 14,
            borderRadius: 14,
            fontSize: 16,
            fontWeight: 600,
            border: 'none',
            cursor: 'pointer',
          }}
        >
          Edit Order
        </button>
        <button
          onClick={() => onDelete(order.id)}
          style={{
            flex: 1,
            background: colors.card,
            color: colors.red,
            padding: 14,
            borderRadius: 14,
            fontSize: 16,
            fontWeight: 600,
            border: 'none',
            cursor: 'pointer',
          }}
        >
          Hapus
        </button>
      </div>
    </Sheet>
  );
};

export default OrderDetailSheet;
