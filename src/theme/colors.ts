export type ThemeMode = 'light' | 'dark';

export interface ThemePalette {
  readonly brand: {
    readonly navy: string;
    readonly blue: string;
    readonly blueLight: string;
  };
  readonly financial: {
    readonly income: string;
    readonly incomeLight: string;
    readonly expense: string;
    readonly expenseLight: string;
  };
  readonly backgroundTokens: {
    readonly primary: string;
    readonly surface: string;
  };
  readonly textTokens: {
    readonly primary: string;
    readonly secondary: string;
  };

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

  readonly brandNavy: string;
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
  brand: {
    navy: '#123B6D',
    blue: '#2563EB',
    blueLight: '#EAF2FF',
  },
  financial: {
    income: '#16A36A',
    incomeLight: '#E8F8F0',
    expense: '#D64545',
    expenseLight: '#FDECEC',
  },
  backgroundTokens: {
    primary: '#F7F9FC',
    surface: '#FFFFFF',
  },
  textTokens: {
    primary: '#142033',
    secondary: '#667085',
  },

  background: '#F7F9FC',
  surface: '#FFFFFF',
  surfaceMuted: '#F7F9FC',
  border: '#E5EAF0',
  borderStrong: '#CFD7E3',

  textPrimary: '#142033',
  text: '#142033',
  textSecondary: '#667085',
  textMuted: '#667085',
  mutedText: '#667085',
  textOnAccent: '#FFFFFF',

  brandNavy: '#123B6D',
  primary: '#2563EB',
  primaryPressed: '#1D4ED8',
  primarySoft: '#EAF2FF',
  primaryBorder: '#C7DCFF',

  income: '#16A36A',
  incomeSoft: '#E8F8F0',
  incomeBorder: '#BCE8D2',

  expense: '#D64545',
  expenseSoft: '#FDECEC',
  expenseBorder: '#F7C9C9',

  profit: '#16A36A',
  profitSoft: '#E8F8F0',
  profitBorder: '#BCE8D2',

  loss: '#D64545',
  lossSoft: '#FDECEC',
  lossBorder: '#F7C9C9',

  warning: '#B45309',
  warningSoft: '#FEF3C7',

  overlay: 'rgba(20, 32, 51, 0.45)',
};

export const darkColors: ThemePalette = {
  brand: {
    navy: '#93C5FD',
    blue: '#3B82F6',
    blueLight: '#162847',
  },
  financial: {
    income: '#34D399',
    incomeLight: '#0F2E23',
    expense: '#F87171',
    expenseLight: '#36191D',
  },
  backgroundTokens: {
    primary: '#0B1220',
    surface: '#131D31',
  },
  textTokens: {
    primary: '#F1F5F9',
    secondary: '#94A3B8',
  },

  background: '#0B1220',
  surface: '#131D31',
  surfaceMuted: '#19263E',
  border: '#24334F',
  borderStrong: '#344970',

  textPrimary: '#F1F5F9',
  text: '#F1F5F9',
  textSecondary: '#94A3B8',
  textMuted: '#94A3B8',
  mutedText: '#94A3B8',
  textOnAccent: '#FFFFFF',

  brandNavy: '#93C5FD',
  primary: '#3B82F6',
  primaryPressed: '#2563EB',
  primarySoft: '#162847',
  primaryBorder: '#29487A',

  income: '#34D399',
  incomeSoft: '#0F2E23',
  incomeBorder: '#1D5440',

  expense: '#F87171',
  expenseSoft: '#36191D',
  expenseBorder: '#642A32',

  profit: '#34D399',
  profitSoft: '#0F2E23',
  profitBorder: '#1D5440',

  loss: '#F87171',
  lossSoft: '#36191D',
  lossBorder: '#642A32',

  warning: '#FBBF24',
  warningSoft: '#33260F',

  overlay: 'rgba(2, 6, 23, 0.72)',
};

export const DEFAULT_THEME_MODE: ThemeMode = 'light';

export const colors = lightColors;

export function resolveThemeMode(mode?: string | null): ThemeMode {
  return mode === 'dark' ? 'dark' : 'light';
}

export function getThemePalette(mode: ThemeMode): ThemePalette {
  return mode === 'dark' ? darkColors : lightColors;
}
