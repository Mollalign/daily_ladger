export type SupportedCurrencyCode = 'ETB' | 'USD' | 'EUR' | 'GBP';

export interface CurrencyConfig {
  /** ISO 4217 currency code. */
  readonly code: SupportedCurrencyCode;
  /** Human-readable currency name. */
  readonly name: string;
  /** Display symbol or code prefix. */
  readonly symbol: string;
  /** Whether a space is placed between the symbol and formatted number (e.g. "ETB 100.00"). */
  readonly spaceAfterSymbol?: boolean;
  /** BCP 47 locale tag used for grouping and decimal formatting. */
  readonly locale: string;
  /** Number of decimal places to display for monetary amounts. */
  readonly decimalPlaces: number;
}

export const SUPPORTED_CURRENCIES: readonly CurrencyConfig[] = [
  {
    code: 'ETB',
    name: 'Ethiopian Birr',
    symbol: 'ETB',
    spaceAfterSymbol: true,
    locale: 'en-US',
    decimalPlaces: 2,
  },
  {
    code: 'USD',
    name: 'US Dollar',
    symbol: '$',
    spaceAfterSymbol: false,
    locale: 'en-US',
    decimalPlaces: 2,
  },
  {
    code: 'EUR',
    name: 'Euro',
    symbol: '€',
    spaceAfterSymbol: false,
    locale: 'en-US',
    decimalPlaces: 2,
  },
  {
    code: 'GBP',
    name: 'British Pound',
    symbol: '£',
    spaceAfterSymbol: false,
    locale: 'en-US',
    decimalPlaces: 2,
  },
] as const;

const CURRENCIES_BY_CODE: Record<SupportedCurrencyCode, CurrencyConfig> = {
  ETB: SUPPORTED_CURRENCIES[0],
  USD: SUPPORTED_CURRENCIES[1],
  EUR: SUPPORTED_CURRENCIES[2],
  GBP: SUPPORTED_CURRENCIES[3],
};

export const DEFAULT_CURRENCY_CODE: SupportedCurrencyCode = 'ETB';

/**
 * Centralized default currency configuration (ETB).
 */
export const DEFAULT_CURRENCY: CurrencyConfig = CURRENCIES_BY_CODE[DEFAULT_CURRENCY_CODE];

/**
 * Resolves a currency code to its CurrencyConfig, safely falling back to ETB.
 */
export function getCurrencyConfig(code: string | null | undefined): CurrencyConfig {
  if (code === 'ETB' || code === 'USD' || code === 'EUR' || code === 'GBP') {
    return CURRENCIES_BY_CODE[code];
  }
  return DEFAULT_CURRENCY;
}
