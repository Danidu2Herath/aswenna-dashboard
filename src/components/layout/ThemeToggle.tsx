import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { applyTheme, resolveInitialTheme, type ThemeName } from '@/lib/theme';
import { strings } from '@/strings';

export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeName>(() => resolveInitialTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  return (
    <button
      type="button"
      aria-label={strings.common.theme}
      onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      className="border-card-line text-soft hover:text-text grid size-9 place-items-center rounded-full border transition-colors duration-200"
    >
      {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}
