import React, { useEffect } from 'react';
import { colors } from '../styleTokens';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  background?: string;
}

export const Sheet: React.FC<SheetProps> = ({ open, onClose, children, background }) => {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  return (
    <div
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.38)',
        zIndex: 60,
        opacity: open ? 1 : 0,
        pointerEvents: open ? 'auto' : 'none',
        transition: 'opacity 0.2s ease',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          background: background ?? colors.card,
          borderRadius: '20px 20px 0 0',
          maxHeight: '86vh',
          overflowY: 'auto',
          transform: open ? 'translateY(0)' : 'translateY(100%)',
          transition: 'transform 0.25s ease',
          padding: '10px 18px 28px 18px',
          margin: '0 auto',
          maxWidth: 480,
          boxShadow: '0 -8px 30px rgba(0,0,0,0.15)',
        }}
      >
        <div
          style={{
            width: 36,
            height: 5,
            background: '#D1D1D6',
            borderRadius: 3,
            margin: '4px auto 14px auto',
          }}
        />
        {children}
      </div>
    </div>
  );
};

export default Sheet;
