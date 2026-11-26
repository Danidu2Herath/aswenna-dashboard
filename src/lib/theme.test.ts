import { beforeEach, describe, expect, it, vi } from 'vitest';
import { applyTheme, getStoredTheme, resolveInitialTheme } from './theme';

function stubPrefersDark(matches: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockReturnValue({
      matches,
      media: '(prefers-color-scheme: dark)',
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  );
}

describe('theme', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    stubPrefersDark(false);
  });

  it('resolves to the stored theme when one is stored', () => {
    localStorage.setItem('aswenna-theme', 'dark');
    expect(resolveInitialTheme()).toBe('dark');
  });

  it('falls back to the OS preference when nothing is stored', () => {
    stubPrefersDark(true);
    expect(getStoredTheme()).toBeNull();
    expect(resolveInitialTheme()).toBe('dark');
  });

  it('defaults to light when nothing is stored and the OS prefers light', () => {
    expect(resolveInitialTheme()).toBe('light');
  });

  it('adds the dark class to the document element and persists the choice', () => {
    applyTheme('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('aswenna-theme')).toBe('dark');
  });

  it('removes the dark class when switching back to light', () => {
    applyTheme('dark');
    applyTheme('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('aswenna-theme')).toBe('light');
  });
});
