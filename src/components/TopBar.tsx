import React from 'react';
import { colors } from '../styleTokens';

interface TopBarProps {
  title: string;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  children?: React.ReactNode; // optional extra row (segmented control, search)
}

export const TopBar: React.FC<TopBarProps> = ({ title, leftSlot, rightSlot, children }) => (
  <div style={{ padding: '14px 18px 10px 18px', background: 'transparent', flexShrink: 0 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 28 }}>
      <div>{leftSlot}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>{rightSlot}</div>
    </div>
    <h1 style={{ fontSize: 28, fontWeight: 700, margin: '6px 0 2px 0', letterSpacing: '-0.3px', color: colors.label }}>
      {title}
    </h1>
    {children}
  </div>
);

export default TopBar;
