// Shared style tokens for the Rekap app — a light, iOS-flavored look:
// system font stack, iOS blue accent, soft gray surfaces, grouped list rows.
export const colors = {
  bg: '#F2F2F7',
  card: '#FFFFFF',
  label: '#1C1C1E',
  subLabel: '#6B6B70',
  sep: 'rgba(60,60,67,0.14)',
  blue: '#0A72E8',
  green: '#1C8A3F',
  greenBg: '#E4F5E9',
  orange: '#9A5800',
  orangeBg: '#FFF1DC',
  red: '#C13327',
  redBg: '#FDE5E2',
  purple: '#7A3FC4',
};

export const fontStack =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

export const avatarColors = ['#0A72E8', '#7A3FC4', '#C13327', '#1C8A3F', '#B5690A', '#0A95B0', '#C23B74'];

export function avatarColorFor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return avatarColors[hash % avatarColors.length];
}
