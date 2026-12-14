import { ColorThemeId } from '../types/game';

export const UI_SETTINGS_STORAGE_KEY = 'velvet_vault_ui_settings_v1';

export interface UiSettings {
  colorTheme: ColorThemeId;
  soundEnabled: boolean;
}

export interface ColorThemeOption {
  id: ColorThemeId;
  name: string;
  tagline: string;
  modeLabel: 'Light' | 'Dark';
  backgroundHex: string;
  backgroundAltHex: string;
  headingHex: string;
  surfaceHex: string;
  isDark: boolean;
}

export const COLOR_THEMES: ColorThemeOption[] = [
  {
    id: 'blush_plum',
    name: 'Warm Blush + Deep Plum',
    tagline: 'Cheeky, Flirty, Inviting',
    modeLabel: 'Light',
    backgroundHex: '#F6D6DF',
    backgroundAltHex: '#F8E1E7',
    headingHex: '#3B1632',
    surfaceHex: '#FAE6EC',
    isDark: false,
  },
  {
    id: 'cream_berry',
    name: 'Butter Cream + Berry Magenta',
    tagline: 'Witty, Upbeat, Bold',
    modeLabel: 'Light',
    backgroundHex: '#FBF3D5',
    backgroundAltHex: '#FAF1DA',
    headingHex: '#9E1946',
    surfaceHex: '#FDF6DF',
    isDark: false,
  },
  {
    id: 'cocoa_apricot',
    name: 'Deep Cocoa + Warm Apricot',
    tagline: 'After-Hours Playful, Cozy',
    modeLabel: 'Dark',
    backgroundHex: '#231418',
    backgroundAltHex: '#321D22',
    headingHex: '#FF9B71',
    surfaceHex: '#28161B',
    isDark: true,
  },
];

export function isValidColorThemeId(v: unknown): v is ColorThemeId {
  return v === 'blush_plum' || v === 'cream_berry' || v === 'cocoa_apricot';
}

export function loadUiSettings(): UiSettings {
  const fallback: UiSettings = {
    colorTheme: 'cocoa_apricot',
    soundEnabled: true,
  };
  try {
    const raw = localStorage.getItem(UI_SETTINGS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<UiSettings>;
    return {
      colorTheme: isValidColorThemeId(parsed.colorTheme)
        ? parsed.colorTheme
        : fallback.colorTheme,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean'
          ? parsed.soundEnabled
          : fallback.soundEnabled,
    };
  } catch {
    return fallback;
  }
}

export function saveUiSettings(settings: UiSettings): void {
  try {
    localStorage.setItem(UI_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota issues
  }
}

export function applyColorTheme(theme: ColorThemeId): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.theme = theme;
  if (theme === 'cocoa_apricot') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}
