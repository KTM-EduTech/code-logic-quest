import { useCallback, useEffect, useState } from 'react';
import type { ThemeMode } from '../types.ts';
import { readStoredState, writeStoredState } from '../utils/storage.ts';

function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeMode>(() => readStoredState().theme);

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === 'light' ? 'dark' : 'light';
      writeStoredState((current) => ({
        ...current,
        theme: next,
      }));
      return next;
    });
  }, []);

  return { theme, toggleTheme };
}
