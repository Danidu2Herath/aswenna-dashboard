export type ThemeName = 'light' | 'dark';

const STORAGE_KEY = 'aswenna-theme';

export function getStoredTheme(): ThemeName | null {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === 'light' || stored === 'dark' ? stored : null;
}

export function prefersDark(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
}

export function resolveInitialTheme(): ThemeName {
  return getStoredTheme() ?? (prefersDark() ? 'dark' : 'light');
}

export function applyTheme(theme: ThemeName): void {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  localStorage.setItem(STORAGE_KEY, theme);
}
