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
    className="rk-card rk-glass"
    onClick={onClick}
    role={onClick ? 'button' : undefined}
    tabIndex={onClick ? 0 : undefined}
    onKeyDown={(e) => {
      if (onClick && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onClick();
      }
    }}
    style={{ minWidth: 0, background: colors.card, borderRadius: 20, padding: 14, cursor: onClick ? 'pointer' : 'default' }}
  >
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
      <div
        style={{ width: 30, height: 30, borderRadius: 9, background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        {icon}
      </div>
      {onClick && (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ stroke: colors.subLabel }} strokeWidth="2.4" aria-hidden="true">
          <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
    <div style={{ fontSize: 12, color: colors.subLabel, fontWeight: 500 }}>{label}</div>
    <div
      style={{
        fontSize: 19,
        fontWeight: 700,
        marginTop: 2,
        color: colors.label,
        letterSpacing: '-0.3px',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}
    >
      {value}
    </div>
  </div>
);

export default StatCard;
