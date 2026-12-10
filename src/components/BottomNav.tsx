import React from 'react';
import { TabKey } from '../types';
import { colors } from '../styleTokens';

const DashboardIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="7" height="9" rx="1" />
    <rect x="14" y="3" width="7" height="5" rx="1" />
    <rect x="14" y="12" width="7" height="9" rx="1" />
    <rect x="3" y="16" width="7" height="5" rx="1" />
  </svg>
);
const ListIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M8 6h13M8 12h13M8 18h13" strokeLinecap="round" />
    <circle cx="3.5" cy="6" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="3.5" cy="12" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="3.5" cy="18" r="1.4" fill="currentColor" stroke="none" />
  </svg>
);
const AddIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v8M8 12h8" strokeLinecap="round" />
  </svg>
);
const SettingsIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15 1.65 1.65 0 0 0 3.17 14H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

interface BottomNavProps {
  active: TabKey;
  onChange: (tab: TabKey) => void;
  showDashboardAlert: boolean;
}

const tabs: { key: TabKey; label: string; Icon: React.FC }[] = [
  { key: 'dashboard', label: 'Dashboard', Icon: DashboardIcon },
  { key: 'orders', label: 'Orders', Icon: ListIcon },
  { key: 'add', label: 'Add', Icon: AddIcon },
  { key: 'settings', label: 'Settings', Icon: SettingsIcon },
];

/** Floating glass tab bar, iOS style. */
export const BottomNav: React.FC<BottomNavProps> = ({ active, onChange, showDashboardAlert }) => (
  <nav
    style={{
      position: 'fixed',
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 40,
      padding: '0 14px',
      paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 10px)',
      pointerEvents: 'none',
    }}
  >
    <div
      className="rk-glass-bar"
      style={{ display: 'flex', maxWidth: 452, margin: '0 auto', borderRadius: 32, padding: 5, pointerEvents: 'auto' }}
    >
      {tabs.map(({ key, label, Icon }) => {
        const isActive = active === key;
        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            aria-current={isActive ? 'page' : undefined}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
              padding: '7px 4px 6px 4px',
              border: 'none',
              borderRadius: 26,
              cursor: 'pointer',
              background: isActive ? 'rgba(255, 255, 255, 0.72)' : 'transparent',
              boxShadow: isActive ? 'inset 0 1px 0 rgba(255,255,255,0.95), 0 2px 10px rgba(30,45,90,0.12)' : 'none',
              color: isActive ? colors.blue : colors.subLabel,
              fontSize: 11,
              fontWeight: isActive ? 600 : 500,
              fontFamily: 'inherit',
              position: 'relative',
            }}
          >
            <span key={isActive ? 'on' : 'off'} className={isActive ? 'rk-bounce' : undefined} style={{ display: 'flex' }}>
              <Icon />
            </span>
            <span>{label}</span>
            {key === 'dashboard' && showDashboardAlert && (
              <span
                style={{ position: 'absolute', top: 6, right: '28%', width: 8, height: 8, borderRadius: '50%', background: colors.red }}
              />
            )}
          </button>
        );
      })}
    </div>
  </nav>
);

export default BottomNav;
