import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { render, renderHook, act, waitFor } from '@testing-library/react';
import { describe, expect, it, beforeEach } from 'vitest';
import type { ServiceState } from '@/types';
import { applyTheme } from '@/lib/theme';
import { useThemeColors } from '@/lib/useThemeColors';
import { Sparkline } from './Sparkline';
import { UptimeBar } from './UptimeBar';

const CHART_DIR = join(process.cwd(), 'src/components/charts');

/**
 * jsdom does not evaluate stylesheets, so getComputedStyle returns nothing for
 * our custom properties. Set them inline on <html> for both themes so the hook
 * has something real to read.
 */
function seedVars() {
  const root = document.documentElement;
  root.style.setProperty('--accent', '#0071e3');
  root.style.setProperty('--tertiary', '#1a6a2e');
  root.style.setProperty('--text', '#1d1d1f');
  root.style.setProperty('--soft', '#5f5f64');
  root.style.setProperty('--card-line', 'rgba(26,106,46,0.16)');
  root.style.setProperty('--surface', '#fffcf4');
}

describe('useThemeColors', () => {
  beforeEach(() => {
    document.documentElement.classList.remove('dark');
    seedVars();
  });

  it('reads the accent colour from the document custom properties', () => {
    const { result } = renderHook(() => useThemeColors());
    expect(result.current.accent).toBe('#0071e3');
  });

  it('re-reads the colours when the theme class changes', async () => {
    const { result } = renderHook(() => useThemeColors());
    const lightAccent = result.current.accent;

    act(() => {
      document.documentElement.style.setProperty('--accent', '#2988ff');
      applyTheme('dark');
    });

    await waitFor(() => expect(result.current.accent).not.toBe(lightAccent));
    expect(result.current.accent).toBe('#2988ff');
  });
});

describe('chart sources', () => {
  it('contain no hard-coded hex colours', () => {
    const files = readdirSync(CHART_DIR).filter((f) => f.endsWith('.tsx') && !f.includes('.test.'));
    expect(files.length).toBeGreaterThan(0);
    files.forEach((f) => {
      const source = readFileSync(join(CHART_DIR, f), 'utf8');
      expect(source, `${f} must take its colours from useThemeColors`).not.toMatch(
        /#[0-9a-fA-F]{3,8}\b/,
      );
    });
  });
});

describe('Sparkline', () => {
  it('draws one polyline for the series', () => {
    const { container } = render(<Sparkline values={[1, 4, 2, 8, 5]} />);
    expect(container.querySelectorAll('polyline')).toHaveLength(1);
  });
});

describe('UptimeBar', () => {
  it('renders one segment per sample', () => {
    const samples: ServiceState[] = Array.from({ length: 24 }, (_, i) => (i === 3 ? 'down' : 'up'));
    const { container } = render(<UptimeBar samples={samples} />);
    expect(container.querySelectorAll('[data-state]')).toHaveLength(24);
    expect(container.querySelectorAll('[data-state="down"]')).toHaveLength(1);
  });
});
