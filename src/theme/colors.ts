import type { ThemeAccent } from '../types/settings';

export const ACCENT_COLORS: Record<
  ThemeAccent,
  {primary: string; glow: string; muted: string}
> = {
  cyan: {
    primary: '#00f5ff',
    glow: 'rgba(0, 245, 255, 0.45)',
    muted: 'rgba(0, 245, 255, 0.18)',
  },
  blue: {
    primary: '#3b82f6',
    glow: 'rgba(59, 130, 246, 0.45)',
    muted: 'rgba(59, 130, 246, 0.18)',
  },
  violet: {
    primary: '#a78bfa',
    glow: 'rgba(167, 139, 250, 0.45)',
    muted: 'rgba(167, 139, 250, 0.18)',
  },
  green: {
    primary: '#34d399',
    glow: 'rgba(52, 211, 153, 0.45)',
    muted: 'rgba(52, 211, 153, 0.18)',
  },
};

export const palette = {
  background: '#030508',
  backgroundElevated: '#0a0f16',
  gridLine: 'rgba(0, 245, 255, 0.04)',
  glass: 'rgba(255, 255, 255, 0.04)',
  glassBorder: 'rgba(255, 255, 255, 0.1)',
  textPrimary: '#f4f8ff',
  textSecondary: 'rgba(244, 248, 255, 0.62)',
  textMuted: 'rgba(244, 248, 255, 0.38)',
  danger: '#ff4d6d',
  success: '#22c55e',
  regen: '#22d3ee',
  accel: '#f97316',
};