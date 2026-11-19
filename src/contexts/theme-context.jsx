import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const systemColorScheme = useColorScheme();
  const [themeOverride, setThemeOverride] = useState(null);
  const systemMode = systemColorScheme === 'dark' ? 'dark' : 'light';
  const mode = themeOverride ?? systemMode;

  const toggleTheme = useCallback(() => {
    setThemeOverride((currentMode) => {
      const activeMode = currentMode ?? systemMode;
      return activeMode === 'dark' ? 'light' : 'dark';
    });
  }, [systemMode]);

  const value = useMemo(
    () => ({ mode, colors: Colors[mode], toggleTheme }),
    [mode, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }

  return context;
}
