import React, { useEffect, useRef, useState } from 'react';
import { colors } from '../styleTokens';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  background?: string;
}

const EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';
const DISMISS_AT = 90; // px dragged down before letting go closes the sheet
const OPEN_GUARD_MS = 400; // ignore backdrop taps right after opening (the opening tap itself)

export const Sheet: React.FC<SheetProps> = ({ open, onClose, children, background }) => {
  // Keep showing the last content while the sheet slides closed.
  const lastChildren = useRef<React.ReactNode>(children);
  if (open) lastChildren.current = children;

  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startY = useRef(0);
  const openedAt = useRef(0);

  useEffect(() => {
    if (open) {
      openedAt.current = Date.now();
    } else {
      setDragY(0);
      setDragging(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  function onDown(e: React.PointerEvent<HTMLDivElement>) {
    startY.current = e.clientY;
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }
  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    setDragY(Math.max(0, e.clientY - startY.current));
  }
  function onUp() {
    if (!dragging) return;
    setDragging(false);
    if (dragY > DISMISS_AT) onClose();
    else setDragY(0);
  }

  return (
    <div
      role="presentation"
      aria-hidden={!open}
      onClick={(e) => {
        if (e.target === e.currentTarget && Date.now() - openedAt.current > OPEN_GUARD_MS) onClose();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(10, 15, 30, 0.28)',
        zIndex: 60,
        opacity: open ? 1 - Math.min(dragY / 500, 0.6) : 0,
        visibility: open ? 'visible' : 'hidden',
        pointerEvents: open ? 'auto' : 'none',
        transition: dragging ? 'none' : `opacity 0.3s ease, visibility 0s linear ${open ? '0s' : '0.42s'}`,
      }}
    >
      <div
        className="rk-glass-sheet"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          background: background ?? colors.card,
          borderRadius: '26px 26px 0 0',
          borderBottom: 'none',
          maxHeight: '86vh',
          overflowY: 'auto',
          transform: open ? `translateY(${dragY}px)` : 'translateY(100%)',
          transition: dragging ? 'none' : `transform 0.42s ${EASE}`,
          padding: '0 18px 28px 18px',
          margin: '0 auto',
          maxWidth: 480,
        }}
      >
        <div
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          style={{ padding: '10px 0 14px 0', margin: '0 -18px', touchAction: 'none', cursor: 'grab' }}
        >
          <div style={{ width: 36, height: 5, background: 'rgba(60, 60, 67, 0.3)', borderRadius: 3, margin: '4px auto 0 auto' }} />
        </div>
        {open ? children : lastChildren.current}
      </div>
    </div>
  );
};

export default Sheet;
