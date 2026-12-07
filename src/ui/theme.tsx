import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { Platform, useColorScheme } from 'react-native';
export const palette = { light: { bg: '#F6F8FC', surface: '#FFFFFF', elevated: '#EFF3FA', text: '#172033', muted: '#69758A', border: '#E2E7F0', accent: '#315EEC', accentSoft: '#E9EEFF', positive: '#177B58', warning: '#A96200', danger: '#BF3A4B' }, dark: { bg: '#10141D', surface: '#181F2B', elevated: '#222B3A', text: '#F3F6FC', muted: '#A4AEC0', border: '#2B3546', accent: '#9AAFFF', accentSoft: '#25365E', positive: '#58C89E', warning: '#FFB860', danger: '#FF8E9A' } };
export type ThemePreference = 'system' | 'light' | 'dark';
type Theme = { scheme: 'light' | 'dark'; preference: ThemePreference; colors: typeof palette.light; toggle: () => void; setPreference: (preference: ThemePreference) => void };
const ThemeContext = createContext<Theme | null>(null);
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [preference, setChoice] = useState<ThemePreference>('system');
  const userChanged = useRef(false);
  const queued = useRef(Promise.resolve());
  const key = 'karunya.appearance.v1';

  useEffect(() => {
    let active = true;
    async function restore() {
      try {
        const stored = Platform.OS === 'web' ? globalThis.localStorage?.getItem(key) : await SecureStore.getItemAsync(key);
        if (active && !userChanged.current && (stored === 'light' || stored === 'dark' || stored === 'system')) setChoice(stored);
      } catch { /* Keep the system preference when device storage is unavailable. */ }
    }
    void restore();
    return () => { active = false; };
  }, []);

  const setPreference = useCallback((choice: ThemePreference) => {
    userChanged.current = true;
    setChoice(choice);
    queued.current = queued.current.then(async () => {
      if (Platform.OS === 'web') globalThis.localStorage?.setItem(key, choice);
      else await SecureStore.setItemAsync(key, choice);
    }).catch(() => { /* The current session still uses the selected appearance. */ });
  }, []);
  const scheme: 'light' | 'dark' = (preference === 'system' ? system : preference) === 'dark' ? 'dark' : 'light';
  const value = useMemo<Theme>(() => ({
    scheme,
    preference,
    colors: palette[scheme],
    toggle: () => setPreference(scheme === 'dark' ? 'light' : 'dark'),
    setPreference,
  }), [preference, scheme, setPreference]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
export function useTheme() { const value = useContext(ThemeContext); if (!value) throw new Error('ThemeProvider is required'); return value; }
