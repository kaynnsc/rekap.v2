import React, { useRef, useState } from 'react';
import { Order, OrderStatus } from '../types';
import { avatarColorFor, colors } from '../styleTokens';
import { formatRupiah, getExpiryDate, hasWarranty, statusColors } from '../utils';
import { Pill } from './shared';

interface OrderRowProps {
  order: Order;
  status: OrderStatus;
  onOpen: () => void;
  onDelete: () => void;
}

const SEGMENT_WIDTH = 72;
const TAP_SLOP = 6; // px of sideways movement still counted as a tap

const ellipsis: React.CSSProperties = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };

function shortDate(d: Date): string {
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

/** "12 hari lagi · s/d 21 Des", "Lewat 3 hari", "Lifetime". */
function periodText(order: Order): string {
  const expiry = getExpiryDate(order);
  if (!expiry) return 'Lifetime';
  const left = Math.ceil((expiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (left < 0) return `Lewat ${Math.abs(left)} hari · ${shortDate(expiry)}`;
  if (left === 0) return 'Berakhir hari ini';
  return `${left} hari lagi · s/d ${shortDate(expiry)}`;
}

export const OrderRow: React.FC<OrderRowProps> = ({ order, status, onOpen, onDelete }) => {
  const [dragX, setDragX] = useState(0);
  const [open, setOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const startX = useRef(0);
  const moved = useRef(0);
  const wasDrag = useRef(false);

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    startX.current = e.clientX;
    moved.current = 0;
    setDragging(true);
  }
  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    const raw = e.clientX - startX.current;
    moved.current = Math.max(moved.current, Math.abs(raw));
    if (moved.current < TAP_SLOP) return;
    // Only capture the pointer once it is really a swipe, so plain taps stay normal clicks.
    if (!e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.setPointerCapture?.(e.pointerId);
    const dx = open ? raw - SEGMENT_WIDTH : raw;
    setDragX(Math.max(-SEGMENT_WIDTH, Math.min(0, dx)));
  }
  function onPointerUp() {
    if (!dragging) return;
    setDragging(false);
    wasDrag.current = moved.current >= TAP_SLOP;
    if (!wasDrag.current) return; // a tap: handled by onClick
    if (dragX < -SEGMENT_WIDTH / 2) {
      setDragX(-SEGMENT_WIDTH);
      setOpen(true);
    } else {
      setDragX(0);
      setOpen(false);
    }
  }
  // The detail sheet opens on click, after the tap has fully finished,
  // so the same tap can't land on the sheet's backdrop and close it again.
  function onClick() {
    if (wasDrag.current) {
      wasDrag.current = false;
      return;
    }
    if (open) {
      setDragX(0);
      setOpen(false);
      return;
    }
    onOpen();
  }
  function handleDelete() {
    setDragX(0);
    setOpen(false);
    onDelete();
  }

  const { fg } = statusColors(status);
  const warrantyOn = hasWarranty(order);
  const lineColor = warrantyOn ? fg : colors.subLabel;
  const initial = order.customer.charAt(0).toUpperCase();
  const gain = order.hargaJual - order.hargaBeli;
  const planText = [order.kode, order.aplikasi, order.plan, order.planSub].filter(Boolean).join(' · ');
  const fhText = [order.firsthand, order.fhAdmin].filter(Boolean).join(' · ');
  const swiped = dragX < 0;

  return (
    <div className="rk-row" style={{ position: 'relative', overflow: 'hidden', borderBottom: `1px solid ${colors.sep}` }}>
      <button
        onClick={handleDelete}
        aria-label={`Hapus order ${order.customer}`}
        tabIndex={swiped ? 0 : -1}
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
          opacity: swiped ? 1 : 0,
          pointerEvents: swiped ? 'auto' : 'none',
          transition: 'opacity 0.15s ease',
        }}
      >
        Hapus
      </button>
      <div
        role="button"
        tabIndex={0}
        aria-label={`Buka order ${order.customer}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen();
          }
        }}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '12px 14px',
          position: 'relative',
          background: swiped ? 'rgba(250, 250, 252, 0.96)' : 'transparent',
          transform: `translateX(${dragX}px)`,
          transition: dragging ? 'none' : 'transform 0.25s cubic-bezier(0.32, 0.72, 0, 1)',
          touchAction: 'pan-y',
          cursor: 'pointer',
          outline: 'none',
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
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35)',
          }}
        >
          {initial}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
            <span style={{ fontSize: 15.5, fontWeight: 600, color: colors.label, ...ellipsis }}>{order.customer}</span>
            {!warrantyOn && <Pill label="Tanpa garansi" fg={colors.subLabel} bg="rgba(118,118,128,0.16)" />}
          </div>
          <div style={{ fontSize: 13, color: colors.label, opacity: 0.8, marginTop: 2, ...ellipsis }}>{planText || '—'}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, marginTop: 3, minWidth: 0 }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: lineColor, flexShrink: 0 }} />
            <span style={{ color: lineColor, fontWeight: 600, flexShrink: 0 }}>{periodText(order)}</span>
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
