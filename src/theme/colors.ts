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

export const colors = lightColors;
