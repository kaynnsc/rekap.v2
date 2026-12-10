import React, { useRef, useState } from 'react';
import { Order, OrderStatus } from '../types';
import { avatarColorFor, colors } from '../styleTokens';
import { formatRupiah, getExpiryDate, statusColors } from '../utils';
import { Pill } from './shared';

const ellipsis: React.CSSProperties = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };

function shortDate(d: Date): string {
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

/** "12 hari lagi · s/d 21 Des", "Lewat 3 hari", "Lifetime". */
function warrantyText(order: Order): string {
  const expiry = getExpiryDate(order);
  if (!expiry) return 'Lifetime';
  const left = Math.ceil((expiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (left < 0) return `Lewat ${Math.abs(left)} hari · ${shortDate(expiry)}`;
  if (left === 0) return 'Berakhir hari ini';
  return `${left} hari lagi · s/d ${shortDate(expiry)}`;
}

interface OrderRowProps {
  order: Order;
  status: OrderStatus;
  onOpen: () => void;
  onDelete: () => void;
}

const SEGMENT_WIDTH = 72;

export const OrderRow: React.FC<OrderRowProps> = ({ order, status, onOpen, onDelete }) => {
  const [dragX, setDragX] = useState(0);
  const [open, setOpen] = useState(false);
  const startX = useRef(0);
  const dragging = useRef(false);
  const moved = useRef(0);

  function onPointerDown(e: React.PointerEvent) {
    startX.current = e.clientX;
    dragging.current = true;
    moved.current = 0;
    (e.target as Element).setPointerCapture?.(e.pointerId);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!dragging.current) return;
    let dx = e.clientX - startX.current;
    if (open) dx -= SEGMENT_WIDTH;
    const clamped = Math.max(-SEGMENT_WIDTH, Math.min(0, dx));
    moved.current = Math.abs(e.clientX - startX.current);
    setDragX(clamped);
  }
  function onPointerUp() {
    if (!dragging.current) return;
    dragging.current = false;
    if (dragX < -SEGMENT_WIDTH / 2) {
      setDragX(-SEGMENT_WIDTH);
      setOpen(true);
    } else {
      setDragX(0);
      setOpen(false);
    }
    if (moved.current < 6 && !open) {
      onOpen();
    }
  }

  const { fg } = statusColors(status);
  const initial = order.customer.charAt(0).toUpperCase();
  const gain = order.hargaJual - order.hargaBeli;
  const planText = [order.kode, order.plan, order.planSub].filter(Boolean).join(' · ');
  const fhText = [order.firsthand, order.fhAdmin].filter(Boolean).join(' · ');

  function handleDelete() {
    setDragX(0);
    setOpen(false);
    onDelete();
  }

  return (
    <div style={{ position: 'relative', overflow: 'hidden', borderBottom: `1px solid ${colors.sep}` }}>
      <button
        onClick={handleDelete}
        aria-label={`Hapus order ${order.customer}`}
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          height: '100%',
          width: SEGMENT_WIDTH,
          background: colors.red,
          color: '#fff',
          border: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 13,
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        Hapus
      </button>
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '12px 14px',
          background: colors.card,
          position: 'relative',
          transform: `translateX(${dragX}px)`,
          transition: dragging.current ? 'none' : 'transform 0.18s ease',
          touchAction: 'pan-y',
          cursor: 'pointer',
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            background: avatarColorFor(order.id),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 15,
            fontWeight: 700,
            color: '#fff',
            flexShrink: 0,
          }}
        >
          {initial}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
            <span style={{ fontSize: 15.5, fontWeight: 600, color: colors.label, ...ellipsis }}>{order.customer}</span>
            {!order.delivered && <Pill label="Pending" fg={colors.orange} bg={colors.orangeBg} />}
          </div>
          <div style={{ fontSize: 13, color: colors.label, opacity: 0.8, marginTop: 2, ...ellipsis }}>
            {planText || '—'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, marginTop: 3, minWidth: 0 }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: fg, flexShrink: 0 }} />
            <span style={{ color: fg, fontWeight: 600, flexShrink: 0 }}>{warrantyText(order)}</span>
            {fhText && <span style={{ color: colors.subLabel, ...ellipsis }}>· {fhText}</span>}
          </div>
        </div>

        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: gain >= 0 ? colors.green : colors.red }}>
            {gain >= 0 ? '+' : '−'}
            {formatRupiah(Math.abs(gain))}
          </div>
          <div style={{ fontSize: 12, color: colors.subLabel, marginTop: 2 }}>Jual {formatRupiah(order.hargaJual)}</div>
        </div>
      </div>
    </div>
  );
};

export default OrderRow;
