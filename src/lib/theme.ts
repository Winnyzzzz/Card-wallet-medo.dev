import { DarkTheme, DefaultTheme, type Theme } from '@react-navigation/native';

// Colors mirror global.css variables exactly
export const THEME = {
  light: {
    background: 'hsl(210 20% 98%)',
    foreground: 'hsl(200 30% 8%)',
    card: 'hsl(0 0% 100%)',
    cardForeground: 'hsl(200 30% 8%)',
    popover: 'hsl(0 0% 100%)',
    popoverForeground: 'hsl(200 30% 8%)',
    primary: 'hsl(152 52% 10%)',
    primaryForeground: 'hsl(0 0% 100%)',
    secondary: 'hsl(200 16% 94%)',
    secondaryForeground: 'hsl(200 30% 12%)',
    muted: 'hsl(200 16% 94%)',
    mutedForeground: 'hsl(200 10% 42%)',
    accent: 'hsl(162 100% 38%)',
    accentForeground: 'hsl(152 52% 8%)',
    destructive: 'hsl(0 72% 45%)',
    destructiveForeground: 'hsl(0 0% 100%)',
    border: 'hsl(200 14% 89%)',
    input: 'hsl(200 14% 87%)',
    ring: 'hsl(162 100% 38%)',
    radius: '0.75rem',
  },
  dark: {
    background: 'hsl(200 18% 8%)',
    foreground: 'hsl(200 12% 96%)',
    card: 'hsl(200 16% 12%)',
    cardForeground: 'hsl(200 12% 96%)',
    popover: 'hsl(200 16% 12%)',
    popoverForeground: 'hsl(200 12% 96%)',
    primary: 'hsl(162 100% 38%)',
    primaryForeground: 'hsl(152 52% 8%)',
    secondary: 'hsl(200 14% 17%)',
    secondaryForeground: 'hsl(200 12% 96%)',
    muted: 'hsl(200 14% 17%)',
    mutedForeground: 'hsl(200 8% 62%)',
    accent: 'hsl(162 100% 38%)',
    accentForeground: 'hsl(152 52% 8%)',
    destructive: 'hsl(0 62% 52%)',
    destructiveForeground: 'hsl(0 0% 100%)',
    border: 'hsl(200 12% 22%)',
    input: 'hsl(200 12% 24%)',
    ring: 'hsl(162 100% 38%)',
    radius: '0.75rem',
  },
};

export const NAV_THEME: Record<'light' | 'dark', Theme> = {
  light: {
    ...DefaultTheme,
    colors: {
      background: THEME.light.background,
      border: THEME.light.border,
      card: THEME.light.card,
      notification: THEME.light.destructive,
      primary: THEME.light.primary,
      text: THEME.light.foreground,
    },
  },
  dark: {
    ...DarkTheme,
    colors: {
      background: THEME.dark.background,
      border: THEME.dark.border,
      card: THEME.dark.card,
      notification: THEME.dark.destructive,
      primary: THEME.dark.primary,
      text: THEME.dark.foreground,
    },
  },
};
