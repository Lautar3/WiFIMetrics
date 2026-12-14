import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LIGHT_THEME, DARK_THEME } from '../theme';

const THEME_STORAGE_KEY = '@wifimetrics:theme_mode_v1';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  // Modo Claro por defecto según especificación
  const [mode, setMode] = useState('light');

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((savedMode) => {
        if (mounted && (savedMode === 'light' || savedMode === 'dark')) {
          setMode(savedMode);
        }
      })
      .catch((err) => console.warn('Error leyendo preferencia de tema:', err));
    return () => {
      mounted = false;
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setMode((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      AsyncStorage.setItem(THEME_STORAGE_KEY, next).catch((err) =>
        console.warn('Error guardando preferencia de tema:', err)
      );
      return next;
    });
  }, []);

  const theme = mode === 'dark' ? DARK_THEME : LIGHT_THEME;

  const value = useMemo(
    () => ({
      theme,
      mode,
      isDark: mode === 'dark',
      toggleTheme,
    }),
    [theme, mode, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme debe utilizarse dentro de un ThemeProvider');
  }
  return ctx;
}
