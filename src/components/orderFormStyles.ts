import React from 'react';
import { colors, fontStack } from '../styleTokens';

export const fieldRowStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '12px 14px',
  borderBottom: `1px solid ${colors.sep}`,
};

export const inputStyle: React.CSSProperties = {
  border: 'none',
  background: 'transparent',
  outline: 'none',
  fontSize: 15,
  color: colors.label,
  textAlign: 'right',
  width: 160,
  fontFamily: fontStack,
};

export const saveButtonStyle: React.CSSProperties = {
  width: '100%',
  background: colors.blue,
  color: '#fff',
  textAlign: 'center',
  padding: 14,
  borderRadius: 14,
  fontSize: 16,
  fontWeight: 600,
  marginTop: 20,
  border: 'none',
  cursor: 'pointer',
};

export function toDateInput(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fromDateInput(value: string): string {
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return new Date().toISOString();
  return new Date(y, m - 1, d).toISOString();
}
