export interface CurrencyConfig {
  /** ISO 4217 currency code (e.g., 'USD', 'EUR', 'GBP'). */
  readonly code: string;
  /** Display symbol (e.g., '$', '€', '£'). */
  readonly symbol: string;
  /** BCP 47 locale tag used for grouping and decimal formatting. */
  readonly locale: string;
  /** Number of decimal places to display for monetary amounts. */
  readonly decimalPlaces: number;
}

/**
 * Centralized currency configuration.
 * Change this single object to switch currency formatting across the app.
 */
export const DEFAULT_CURRENCY: CurrencyConfig = {
  code: 'USD',
  symbol: '$',
  locale: 'en-US',
  decimalPlaces: 2,
};
