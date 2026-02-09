// src/types/theme.types.ts

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent?: string;
  background: string;
  foreground: string;
  muted: string;
  border: string;
  success: string;
  warning: string;
  error: string;
}

export interface ThemeTypography {
  fontFamily: string;
  headingFont?: string;
  fontSize: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    '2xl': string;
    '3xl': string;
    '4xl': string;
  };
}

export interface ThemeSpacing {
  xs: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
  '2xl': string;
}

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  colors: ThemeColors;
  typography?: ThemeTypography;
  spacing?: ThemeSpacing;
  preview?: string;
}

export interface CustomTheme {
  name: string;
  colors: Partial<ThemeColors>;
  typography?: Partial<ThemeTypography>;
  spacing?: Partial<ThemeSpacing>;
}

export type ThemeMode = 'light' | 'dark' | 'auto';

export interface ThemeConfig {
  preset: ThemePreset;
  mode: ThemeMode;
  customizations?: CustomTheme;
}