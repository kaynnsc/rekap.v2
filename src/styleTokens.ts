// Shared style tokens. Every color is a CSS variable defined in animations.css
// for light and dark mode, so switching the theme recolors the whole app at once.
export const colors = {
  bg: 'var(--rk-bg)',
  card: 'var(--rk-card)',
  label: 'var(--rk-label)',
  subLabel: 'var(--rk-sublabel)',
  sep: 'var(--rk-sep)',
  blue: 'var(--rk-blue)',
  blueBg: 'var(--rk-blue-bg)',
  green: 'var(--rk-green)',
  greenBg: 'var(--rk-green-bg)',
  orange: 'var(--rk-orange)',
  orangeBg: 'var(--rk-orange-bg)',
  red: 'var(--rk-red)',
  redBg: 'var(--rk-red-bg)',
  purple: 'var(--rk-purple)',
  field: 'var(--rk-field)', // input and chip backgrounds
  fill: 'var(--rk-fill)', // neutral tinted fills (segmented tracks, chip buttons)
  segActive: 'var(--rk-seg-active)', // selected segment
  elevated: 'var(--rk-elevated)',
  handle: 'var(--rk-handle)',
};

export const fontStack =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

/** Header title face, same as the original Nota app. */
export const titleFont = "'Fraunces', Georgia, 'Times New Roman', serif";

export const avatarColors = ['#0A72E8', '#7A3FC4', '#C13327', '#1C8A3F', '#B5690A', '#0A95B0', '#C23B74'];

export function avatarColorFor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return avatarColors[hash % avatarColors.length];
}
