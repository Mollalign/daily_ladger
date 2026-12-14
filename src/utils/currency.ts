import { DEFAULT_CURRENCY, type CurrencyConfig } from '@/src/constants/currency';

/**
 * Rounds a monetary figure to two decimal places and normalizes `-0` to `0`.
 */
export function roundCurrency(value: number): number {
  const rounded = Math.round((value + Number.EPSILON) * 100) / 100;
  return Object.is(rounded, -0) || rounded === 0 ? 0 : rounded;
}

/**
 * Formats a numeric quantity/unit amount without a currency symbol (e.g., "20.00").
 */
export function formatAmountNumber(
  amount: number,
  config: CurrencyConfig = DEFAULT_CURRENCY
): string {
  const safeValue = Number.isFinite(amount) ? roundCurrency(amount) : 0;
  return new Intl.NumberFormat(config.locale, {
    minimumFractionDigits: config.decimalPlaces,
    maximumFractionDigits: config.decimalPlaces,
  }).format(safeValue);
}

/**
 * Formats a monetary value using the provided or default currency configuration.
 * Negative values are formatted as `-$200.00` or `-ETB 200.00`.
 */
export function formatCurrency(amount: number, config: CurrencyConfig = DEFAULT_CURRENCY): string {
  const safeValue = Number.isFinite(amount) ? roundCurrency(amount) : 0;
  const isNegative = safeValue < 0;
  const formattedNumber = formatAmountNumber(Math.abs(safeValue), config);
  const separator = config.spaceAfterSymbol ? ' ' : '';
  return `${isNegative ? '-' : ''}${config.symbol}${separator}${formattedNumber}`;
}
