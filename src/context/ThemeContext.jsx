import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ThemeContext } from './useTheme';

const THEME_STORAGE_KEY = 'briefready_theme_v1';

function getInitialTheme() {
  try {
    const domTheme = document.documentElement.getAttribute('data-theme');
    if (domTheme === 'dark' || domTheme === 'light') {
      return domTheme;
    }
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'light';
}

function applyThemeToRoot(nextTheme) {
  const root = document.documentElement;
  root.setAttribute('data-theme', nextTheme);
  if (nextTheme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  } catch {
    // ignore storage errors
  }
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getInitialTheme);
  const switchTimerRef = useRef(null);

  useEffect(() => {
    applyThemeToRoot(theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
    };
  }, []);

  const triggerThemeChange = useCallback((updater) => {
    const root = document.documentElement;
    root.classList.add('theme-switching');
    if (switchTimerRef.current) clearTimeout(switchTimerRef.current);

    setThemeState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      const normalized = next === 'dark' ? 'dark' : 'light';
      applyThemeToRoot(normalized);
      return normalized;
    });

    switchTimerRef.current = setTimeout(() => {
      root.classList.remove('theme-switching');
    }, 140);
  }, []);

  const toggleTheme = useCallback(() => {
    triggerThemeChange((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, [triggerThemeChange]);

  const setTheme = useCallback(
    (next) => {
      triggerThemeChange(next);
    },
    [triggerThemeChange]
  );

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === 'dark',
      toggleTheme,
      setTheme,
    }),
    [theme, toggleTheme, setTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
