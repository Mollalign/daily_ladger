import React, { createContext, useContext } from 'react';
import { DEFAULT_THEME_MODE, getThemePalette, type ThemeMode, type ThemePalette } from './colors';

interface ThemeContextValue {
  mode: ThemeMode;
  colors: ThemePalette;
}

const ThemeContext = createContext<ThemeContextValue>({
  mode: DEFAULT_THEME_MODE,
  colors: getThemePalette(DEFAULT_THEME_MODE),
});

export function ThemeProvider({ mode, children }: { mode: ThemeMode; children: React.ReactNode }) {
  const colors = getThemePalette(mode);
  return <ThemeContext.Provider value={{ mode, colors }}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
