import { useCallback, useEffect, useState } from 'react';

export const THEME_STORAGE_KEY = 'vidyora-admin-theme';

export type ThemePreference = 'light' | 'dark' | 'system';

export function readStoredTheme(): ThemePreference {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    if (value === 'light' || value === 'dark' || value === 'system') return value;
  } catch {
    // storage can be blocked; fall back to the OS preference
  }
  return 'system';
}

export function resolveDark(preference: ThemePreference): boolean {
  if (preference === 'system') {
    return Boolean(window.matchMedia?.('(prefers-color-scheme: dark)')?.matches);
  }
  return preference === 'dark';
}

export function applyTheme(preference: ThemePreference): boolean {
  const dark = resolveDark(preference);
  document.documentElement.classList.toggle('dark', dark);
  return dark;
}

/** Dark-mode preference persisted on this device (a UI preference, never a credential). */
export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>(readStoredTheme);
  const [isDark, setIsDark] = useState(() => resolveDark(readStoredTheme()));

  useEffect(() => {
    setIsDark(applyTheme(preference));
    if (preference !== 'system') return;
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    const onChange = () => setIsDark(applyTheme('system'));
    media?.addEventListener('change', onChange);
    return () => media?.removeEventListener('change', onChange);
  }, [preference]);

  const toggleTheme = useCallback(() => {
    const next: ThemePreference = isDark ? 'light' : 'dark';
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignore storage failures; the toggle still works for this session
    }
    setPreference(next);
  }, [isDark]);

  return { preference, isDark, toggleTheme };
}
