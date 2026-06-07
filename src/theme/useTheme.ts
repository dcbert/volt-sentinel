import {useSettingsStore} from '../store/useSettingsStore';
import {ACCENT_COLORS, palette} from './colors';

export function useTheme() {
  const accentKey = useSettingsStore(state => state.accent);
  const accent = ACCENT_COLORS[accentKey];

  return {
    accent,
    palette,
  };
}