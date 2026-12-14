export type ThemeMode = 'light' | 'dark';

export interface ThemePalette {
  readonly background: string;
  readonly surface: string;
  readonly surfaceMuted: string;
  readonly border: string;
  readonly borderStrong: string;

  readonly textPrimary: string;
  readonly text: string;
  readonly textSecondary: string;
  readonly textMuted: string;
  readonly mutedText: string;
  readonly textOnAccent: string;

  readonly primary: string;
  readonly primaryPressed: string;
  readonly primarySoft: string;
  readonly primaryBorder: string;

  readonly income: string;
  readonly incomeSoft: string;
  readonly incomeBorder: string;

  readonly expense: string;
  readonly expenseSoft: string;
  readonly expenseBorder: string;

  readonly profit: string;
  readonly profitSoft: string;
  readonly profitBorder: string;

  readonly loss: string;
  readonly lossSoft: string;
  readonly lossBorder: string;

  readonly warning: string;
  readonly warningSoft: string;

  readonly overlay: string;
}

export const lightColors: ThemePalette = {
  background: '#F5F7FA',
  surface: '#FFFFFF',
  surfaceMuted: '#F8FAFC',
  border: '#E6EBF2',
  borderStrong: '#CFD8E3',

  textPrimary: '#0F1B2D',
  text: '#0F1B2D',
  textSecondary: '#55657A',
  textMuted: '#7C8B9E',
  mutedText: '#7C8B9E',
  textOnAccent: '#FFFFFF',

  primary: '#132A4A',
  primaryPressed: '#0D1F38',
  primarySoft: '#EEF3F9',
  primaryBorder: '#D2DEEC',

  income: '#0F8A5F',
  incomeSoft: '#ECF8F3',
  incomeBorder: '#C5EBD9',

  expense: '#C93B3B',
  expenseSoft: '#FDF1F1',
  expenseBorder: '#F5CECE',

  profit: '#0F8A5F',
  profitSoft: '#ECF8F3',
  profitBorder: '#C5EBD9',

  loss: '#C93B3B',
  lossSoft: '#FDF1F1',
  lossBorder: '#F5CECE',

  warning: '#B45309',
  warningSoft: '#FEF3C7',

  overlay: 'rgba(15, 27, 45, 0.45)',
};

export const darkColors: ThemePalette = {
  background: '#0B1220',
  surface: '#131D31',
  surfaceMuted: '#1A2740',
  border: '#24334F',
  borderStrong: '#33486E',

  textPrimary: '#F1F5F9',
  text: '#F1F5F9',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  mutedText: '#64748B',
  textOnAccent: '#FFFFFF',

  primary: '#3B82F6',
  primaryPressed: '#2563EB',
  primarySoft: '#172947',
  primaryBorder: '#284574',

  income: '#34D399',
  incomeSoft: '#0F2E24',
  incomeBorder: '#1B5240',

  expense: '#F87171',
  expenseSoft: '#33181E',
  expenseBorder: '#602833',

  profit: '#34D399',
  profitSoft: '#0F2E24',
  profitBorder: '#1B5240',

  loss: '#F87171',
  lossSoft: '#33181E',
  lossBorder: '#602833',

  warning: '#FBBF24',
  warningSoft: '#33260F',

  overlay: 'rgba(2, 6, 23, 0.72)',
};

export const DEFAULT_THEME_MODE: ThemeMode = 'light';

export function resolveThemeMode(mode: string | null | undefined): ThemeMode {
  return mode === 'dark' ? 'dark' : 'light';
}

export function getThemePalette(mode: ThemeMode): ThemePalette {
  return mode === 'dark' ? darkColors : lightColors;
}

export const colors = lightColors;
