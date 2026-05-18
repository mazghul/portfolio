import { useState, useEffect } from 'react';

// ── Accent theme ──────────────────────────────────────────────────────────────

export type ThemeId = 'cyan' | 'purple' | 'emerald' | 'amber' | 'rose';

export interface Theme {
  id: ThemeId;
  label: string;
  color: string;
}

export const THEMES: Theme[] = [
  { id: 'cyan',    label: 'Cyan',    color: '#22D3EE' },
  { id: 'purple',  label: 'Purple',  color: '#A855F7' },
  { id: 'emerald', label: 'Emerald', color: '#34D399' },
  { id: 'amber',   label: 'Amber',   color: '#FBBF24' },
  { id: 'rose',    label: 'Rose',    color: '#FB7185' },
];

const THEME_KEY = 'maz-theme';
const DEFAULT_THEME: ThemeId = 'cyan';

function applyTheme(id: ThemeId) {
  document.documentElement.setAttribute('data-theme', id);
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeId>(() => {
    const saved = localStorage.getItem(THEME_KEY) as ThemeId | null;
    return saved && THEMES.some(t => t.id === saved) ? saved : DEFAULT_THEME;
  });

  useEffect(() => {
    applyTheme(theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  return { theme, setTheme: (id: ThemeId) => setThemeState(id) };
}

// ── Light / dark mode ────────────────────────────────────────────────────────

export type ModeId = 'dark' | 'light';

const MODE_KEY = 'maz-mode';
const DEFAULT_MODE: ModeId = 'dark';

function applyMode(mode: ModeId) {
  if (mode === 'light') {
    document.documentElement.setAttribute('data-mode', 'light');
  } else {
    document.documentElement.removeAttribute('data-mode');
  }
}

export function useMode() {
  const [mode, setModeState] = useState<ModeId>(() => {
    const saved = localStorage.getItem(MODE_KEY) as ModeId | null;
    return saved === 'light' || saved === 'dark' ? saved : DEFAULT_MODE;
  });

  useEffect(() => {
    applyMode(mode);
    localStorage.setItem(MODE_KEY, mode);
  }, [mode]);

  const toggleMode = () => setModeState(m => (m === 'dark' ? 'light' : 'dark'));

  return { mode, toggleMode };
}

// ── Call at app startup to avoid flash of wrong appearance ───────────────────

export function initTheme() {
  const theme = (localStorage.getItem(THEME_KEY) as ThemeId | null) ?? DEFAULT_THEME;
  if (THEMES.some(t => t.id === theme)) applyTheme(theme);

  const mode = (localStorage.getItem(MODE_KEY) as ModeId | null) ?? DEFAULT_MODE;
  applyMode(mode);
}
