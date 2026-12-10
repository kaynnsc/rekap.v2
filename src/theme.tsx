import React, { createContext, useContext, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

export type ThemeMode = 'system' | 'light' | 'dark';
type Resolved = 'light' | 'dark';

const KEY = 'rekap.theme';

function readMode(): ThemeMode {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' || v === 'system' ? v : 'system';
  } catch {
    return 'system';
  }
}
function systemIsDark(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches;
}
function resolve(mode: ThemeMode, sysDark: boolean): Resolved {
  return mode === 'system' ? (sysDark ? 'dark' : 'light') : mode;
}
function paint(resolved: Resolved) {
  document.documentElement.dataset.theme = resolved;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#0B0F19' : '#EDF0F7');
}

interface ThemeCtx {
  mode: ThemeMode;
  resolved: Resolved;
  setMode: (m: ThemeMode) => void;
  toggle: () => void;
}
const ThemeContext = createContext<ThemeCtx>({ mode: 'system', resolved: 'light', setMode: () => {}, toggle: () => {} });
export const useTheme = () => useContext(ThemeContext);

/** Hex colors for things that can't read CSS variables (chart library). */
export const PALETTE = {
  light: { blue: '#0A72E8', label: '#1C1C1E', subLabel: '#6B6B70', card: '#FFFFFF', sep: 'rgba(60,60,67,0.14)' },
  dark: { blue: '#3485F2', label: '#F2F3F7', subLabel: '#A1A6B4', card: '#1C1F2A', sep: 'rgba(255,255,255,0.12)' },
};
export function useChartColors() {
  return PALETTE[useTheme().resolved];
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setModeState] = useState<ThemeMode>(readMode);
  const [sysDark, setSysDark] = useState<boolean>(systemIsDark);
  const resolved = resolve(mode, sysDark);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => setSysDark(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => paint(resolved), [resolved]);

  function setMode(next: ThemeMode) {
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // private mode: the choice still applies until reload
    }
    const apply = () => {
      paint(resolve(next, sysDark));
      flushSync(() => setModeState(next));
    };
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    // Cross-fade between themes where the browser supports it.
    if (doc.startViewTransition && !reduce) doc.startViewTransition(apply);
    else apply();
  }

  const toggle = () => setMode(resolved === 'dark' ? 'light' : 'dark');

  return <ThemeContext.Provider value={{ mode, resolved, setMode, toggle }}>{children}</ThemeContext.Provider>;
};

export default ThemeProvider;
