import React, { useEffect, useState } from 'react';
import { colors } from '../styleTokens';

interface UndoBarProps {
  message: string;
  onUndo: () => void;
  onDone: () => void;
  duration?: number;
}

/** Bottom bar with an Undo button that disappears after `duration` ms. Remount (key) to restart it. */
export const UndoBar: React.FC<UndoBarProps> = ({ message, onUndo, onDone, duration = 5000 }) => {
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setStarted(true));
    const t = setTimeout(onDone, duration);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      role="status"
      className="rk-slide-up rk-glass-dark"
      aria-live="polite"
      style={{
        position: 'fixed',
        left: '50%',
        bottom: 92,
        transform: 'translateX(-50%)',
        width: 'calc(100% - 32px)',
        maxWidth: 448,
        background: 'rgba(28,28,30,0.96)',
        color: '#fff',
        borderRadius: 14,
        zIndex: 85,
        overflow: 'hidden',
        boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 10px 12px 16px' }}>
        <span style={{ flex: 1, minWidth: 0, fontSize: 14, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {message}
        </span>
        <button
          onClick={onUndo}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#6CB4FF',
            fontSize: 15,
            fontWeight: 700,
            padding: '6px 10px',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          Undo
        </button>
      </div>
      <div style={{ height: 3, background: 'rgba(255,255,255,0.12)' }}>
        <div
          style={{
            height: '100%',
            background: colors.blue,
            width: started ? '0%' : '100%',
            transition: `width ${duration}ms linear`,
          }}
        />
      </div>
    </div>
  );
};

export default UndoBar;
