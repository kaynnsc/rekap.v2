import React from 'react';
import { colors, titleFont } from '../styleTokens';
import { useTheme } from '../theme';

/** Round glass button for the header, like the Nota header buttons. */
export const HeaderButton: React.FC<{ label: string; onClick?: () => void; badge?: number; children: React.ReactNode }> = ({
  label,
  onClick,
  badge,
  children,
}) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    onClick={onClick}
    className="rk-glass"
    style={{
      position: 'relative',
      width: 38,
      height: 38,
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: colors.label,
      cursor: 'pointer',
      padding: 0,
      flexShrink: 0,
    }}
  >
    {children}
    {badge ? (
      <span
        style={{
          position: 'absolute',
          top: -3,
          right: -3,
          background: colors.red,
          color: '#fff',
          fontSize: 10,
          fontWeight: 700,
          borderRadius: 10,
          minWidth: 17,
          height: 17,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 4px',
          boxSizing: 'border-box',
        }}
      >
        {badge > 9 ? '9+' : badge}
      </span>
    ) : null}
  </button>
);

/** Text button for the header (Cancel / Save). */
export const HeaderPill: React.FC<{ label: string; onClick: () => void; primary?: boolean }> = ({ label, onClick, primary }) => (
  <button
    type="button"
    onClick={onClick}
    className={primary ? undefined : 'rk-glass'}
    style={{
      height: 38,
      padding: '0 16px',
      borderRadius: 19,
      border: primary ? 'none' : undefined,
      background: primary ? colors.blue : undefined,
      color: primary ? '#fff' : colors.label,
      fontSize: 15,
      fontWeight: 600,
      fontFamily: 'inherit',
      cursor: 'pointer',
      whiteSpace: 'nowrap',
      boxShadow: primary ? '0 6px 16px -6px rgba(10, 114, 232, 0.55)' : undefined,
    }}
  >
    {label}
  </button>
);

const MoonIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const SunIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" strokeLinecap="round" />
  </svg>
);

export const ThemeToggle: React.FC = () => {
  const { resolved, toggle } = useTheme();
  const dark = resolved === 'dark';
  return (
    <HeaderButton label={dark ? 'Mode terang' : 'Mode gelap'} onClick={toggle}>
      <span key={resolved} className="rk-spin-in" style={{ display: 'flex' }}>
        {dark ? <SunIcon /> : <MoonIcon />}
      </span>
    </HeaderButton>
  );
};

interface TopBarProps {
  title: string;
  icon?: React.ReactNode;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  themeToggle?: boolean; // show the dark mode button (default true)
  children?: React.ReactNode; // optional extra row (segmented control, search)
}

/** Nota-style header: round buttons on both sides, serif title in the middle. */
export const TopBar: React.FC<TopBarProps> = ({ title, icon, leftSlot, rightSlot, themeToggle = true, children }) => (
  <div style={{ padding: '16px 18px 10px 18px', background: 'transparent', flexShrink: 0 }}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: 10, minHeight: 40 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifySelf: 'start', minWidth: 0 }}>{leftSlot}</div>
      <h1
        style={{
          fontFamily: titleFont,
          fontSize: 21,
          fontWeight: 600,
          margin: 0,
          color: colors.label,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          letterSpacing: '-0.2px',
          whiteSpace: 'nowrap',
        }}
      >
        {icon}
        {title}
      </h1>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifySelf: 'end', minWidth: 0 }}>
        {rightSlot}
        {themeToggle && <ThemeToggle />}
      </div>
    </div>
    {children}
  </div>
);

export default TopBar;
