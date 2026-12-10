import React from 'react';
import { colors } from '../styleTokens';

interface StatCardProps {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  value: string | number;
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({ icon, iconBg, label, value, onClick }) => (
  <div
    onClick={onClick}
    style={{
      flexShrink: 0,
      width: 122,
      background: colors.card,
      borderRadius: 16,
      padding: 14,
      cursor: onClick ? 'pointer' : 'default',
    }}
  >
    <div
      style={{
        width: 28,
        height: 28,
        borderRadius: 8,
        background: iconBg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
      }}
    >
      {icon}
    </div>
    <div style={{ fontSize: 11.5, color: colors.subLabel, fontWeight: 500 }}>{label}</div>
    <div style={{ fontSize: 17, fontWeight: 700, marginTop: 2, color: colors.label }}>{value}</div>
  </div>
);

export default StatCard;
