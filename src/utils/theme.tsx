import { createContext, useContext, useMemo, useState, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';

export const LIGHT_COLORS = {
  background: '#F5F7F8',
  surface: '#FFFFFF',
  surfaceMuted: '#EEF2F4',
  border: '#D9E1E6',
  divider: '#E9EEF1',
  text: '#101828',
  textSecondary: '#475467',
  textMuted: '#667085',
  accent: '#0B5FFF',
  accentWarm: '#B3A369',
  accentSoft: '#EAF2FF',
  danger: '#C2413A',
  dangerSoft: '#FFF1F0',
};

export const DARK_COLORS = {
  background: '#0D141A',
  surface: '#151E26',
  surfaceMuted: '#202C36',
  border: '#34424D',
  divider: '#26333E',
  text: '#F4F7FA',
  textSecondary: '#C5D0D8',
  textMuted: '#8E9BA6',
  accent: '#76A9FF',
  accentWarm: '#D7B967',
  accentSoft: '#1D3968',
  danger: '#FF8A7A',
  dangerSoft: '#4C2528',
};

export type ThemeColors = typeof LIGHT_COLORS;

type ThemeContextValue = {
  colors: ThemeColors;
  mode: 'light' | 'dark';
  setMode: (mode: 'light' | 'dark') => void;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [override, setOverride] = useState<'light' | 'dark' | null>(null);
  const mode = override ?? (systemScheme === 'light' ? 'light' : 'dark');
  const value = useMemo(() => ({
    colors: mode === 'light' ? LIGHT_COLORS : DARK_COLORS,
    mode,
    setMode: (nextMode: 'light' | 'dark') => setOverride(nextMode),
    toggle: () => setOverride((current) => (current ?? mode) === 'dark' ? 'light' : 'dark'),
  }), [mode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useAppTheme must be used inside ThemeProvider');
  return theme;
}

