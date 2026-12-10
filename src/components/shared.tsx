import React, { useEffect, useState } from 'react';
import { colors } from '../styleTokens';

interface ToastProps {
  message: string | null;
  onDone: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, onDone }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!message) return;
    setVisible(true);
    const t = setTimeout(() => {
      setVisible(false);
      setTimeout(onDone, 220);
    }, 1700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message]);

  if (!message) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 96,
        left: '50%',
        transform: visible ? 'translateX(-50%) translateY(0)' : 'translateX(-50%) translateY(10px)',
        background: 'rgba(28,28,30,0.94)',
        color: '#fff',
        padding: '10px 18px',
        borderRadius: 12,
        fontSize: 13.5,
        fontWeight: 500,
        zIndex: 80,
        opacity: visible ? 1 : 0,
        transition: 'all 0.22s ease',
        pointerEvents: 'none',
        whiteSpace: 'nowrap',
        maxWidth: '86%',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}
    >
      {message}
    </div>
  );
};

export const Pill: React.FC<{ label: string; fg: string; bg: string }> = ({ label, fg, bg }) => (
  <span
    style={{
      fontSize: 11,
      fontWeight: 600,
      padding: '3px 9px',
      borderRadius: 20,
      flexShrink: 0,
      whiteSpace: 'nowrap',
      color: fg,
      background: bg,
    }}
  >
    {label}
  </span>
);

export const Group: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ background: colors.card, borderRadius: 14, overflow: 'hidden' }}>{children}</div>
);

export const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      fontSize: 13,
      fontWeight: 600,
      color: colors.subLabel,
      margin: '20px 2px 8px 2px',
    }}
  >
    {children}
  </div>
);
