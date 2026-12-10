import React from 'react';
import { colors, fontStack } from '../styleTokens';

export const fieldStyle: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
  border: `1px solid ${colors.sep}`,
  borderRadius: 10,
  padding: '9px 12px',
  fontSize: 14,
  outline: 'none',
  fontFamily: fontStack,
  background: colors.field,
  color: colors.label,
};

export const EditorHeader: React.FC<{ title: string; hint: string }> = ({ title, hint }) => (
  <>
    <h2 style={{ fontSize: 19, fontWeight: 700, margin: '0 0 4px 0', color: colors.label }}>{title}</h2>
    <div style={{ fontSize: 13, color: colors.subLabel, marginBottom: 14, lineHeight: 1.4 }}>{hint}</div>
  </>
);

export const AddButton: React.FC<{ onClick: () => void; disabled?: boolean; label?: string }> = ({
  onClick,
  disabled,
  label = 'Add',
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    style={{
      background: disabled ? '#B9D3F5' : colors.blue,
      color: '#fff',
      border: 'none',
      borderRadius: 10,
      padding: '0 14px',
      minHeight: 38,
      fontWeight: 600,
      fontSize: 14,
      cursor: disabled ? 'default' : 'pointer',
      flexShrink: 0,
    }}
  >
    {label}
  </button>
);

export const RemoveButton: React.FC<{ label: string; onClick: () => void }> = ({ label, onClick }) => (
  <button
    aria-label={label}
    title={label}
    onClick={onClick}
    style={{
      width: 26,
      height: 26,
      borderRadius: '50%',
      border: 'none',
      background: colors.redBg,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      flexShrink: 0,
      padding: 0,
    }}
  >
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" style={{ stroke: colors.red }} strokeWidth="3">
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
    </svg>
  </button>
);

export const EditorCard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="rk-glass-inner" style={{ background: colors.bg, borderRadius: 16, padding: 12, marginBottom: 10 }}>
    {children}
  </div>
);

export const Chip: React.FC<{ label: string; onRemove: () => void }> = ({ label, onRemove }) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      background: colors.field,
      borderRadius: 20,
      padding: '5px 6px 5px 12px',
      fontSize: 13,
      fontWeight: 500,
      color: colors.label,
      margin: '6px 6px 0 0',
    }}
  >
    {label}
    <button
      aria-label={`Hapus ${label}`}
      onClick={onRemove}
      style={{
        width: 18,
        height: 18,
        borderRadius: '50%',
        border: 'none',
        background: colors.fill,
        color: colors.label,
        fontSize: 12,
        lineHeight: '18px',
        padding: 0,
        cursor: 'pointer',
      }}
    >
      ×
    </button>
  </span>
);
