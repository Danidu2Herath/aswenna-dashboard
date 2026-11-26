import { useEffect, useState } from 'react';

export interface ThemeColors {
  accent: string;
  tertiary: string;
  text: string;
  textSoft: string;
  cardLine: string;
  surface: string;
  success: string;
  warning: string;
  danger: string;
}

const VARS: Record<keyof ThemeColors, string> = {
  accent: '--accent',
  tertiary: '--tertiary',
  text: '--text',
  textSoft: '--soft',
  cardLine: '--card-line',
  surface: '--surface',
  success: '--success',
  warning: '--warning',
  danger: '--danger',
};

function read(): ThemeColors {
  const style = getComputedStyle(document.documentElement);
  const out = {} as ThemeColors;
  (Object.keys(VARS) as Array<keyof ThemeColors>).forEach((key) => {
    out[key] = style.getPropertyValue(VARS[key]).trim();
  });
  return out;
}

/** Chart colours, read from the live CSS custom properties and refreshed whenever the theme changes. */
export function useThemeColors(): ThemeColors {
  const [colors, setColors] = useState<ThemeColors>(() => read());

  useEffect(() => {
    const update = () => setColors(read());
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
    return () => observer.disconnect();
  }, []);

  return colors;
}
