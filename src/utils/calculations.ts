import { DEFAULT_QUANTITY } from '@/src/constants/database';
import type {
  LedgerEntry,
  MonthTotals,
  TodayTotals,
  TransactionType,
  TransactionValidationResult,
} from '@/src/types/ledger';
import { roundCurrency } from './currency';
import { formatLocalDateISO, getMonthDateRange, getMonthPeriodLabel } from './date';

export type ParseResult<T> = { valid: true; value: T } | { valid: false; error: string };

const INTEGER_PATTERN = /^\d+$/;
const DECIMAL_PATTERN = /^(?:\d+(?:\.\d+)?|\.\d+)$/;

/**
 * Calculates line-item total using the core formula: qty * unit.
 */
export function calculateLineTotal(qty: number, unit: number): number {
  return roundCurrency(qty * unit);
}

/**
 * Parses and validates quantity input.
 * Blank input defaults to 1; otherwise must be a positive integer > 0.
 */
export function parseQuantityInput(rawQty: string): ParseResult<number> {
  const trimmed = rawQty.trim();
  if (trimmed === '') {
    return { valid: true, value: DEFAULT_QUANTITY };
  }

  if (trimmed.startsWith('-')) {
    return { valid: false, error: 'Quantity must be greater than 0.' };
  }

  if (!INTEGER_PATTERN.test(trimmed)) {
    return { valid: false, error: 'Quantity must be a whole number greater than 0.' };
  }

  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return { valid: false, error: 'Quantity must be greater than 0.' };
  }

  return { valid: true, value: parsed };
}

/**
 * Parses and validates unit amount input.
 * Required, numeric, and cannot be negative (>= 0).
 */
export function parseUnitAmountInput(rawUnit: string): ParseResult<number> {
  const trimmed = rawUnit.trim();
  if (trimmed === '') {
    return { valid: false, error: 'Amount per unit is required.' };
  }

  if (trimmed.startsWith('-')) {
    return { valid: false, error: 'Unit amount cannot be negative.' };
  }

  if (!DECIMAL_PATTERN.test(trimmed)) {
    return { valid: false, error: 'Enter a valid numeric amount (e.g., 20 or 20.50).' };
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return { valid: false, error: 'Unit amount cannot be negative.' };
  }

  return { valid: true, value: roundCurrency(parsed) };
}

/**
 * Validates raw form inputs according to the original Daily Ledger rules.
 */
export function validateTransactionInput(input: {
  type: TransactionType;
  item: string;
  qty: string;
  unit: string;
}): TransactionValidationResult {
  const trimmedItem = input.item.trim();
  const qtyResult = parseQuantityInput(input.qty);
  const unitResult = parseUnitAmountInput(input.unit);

  const errors: { item?: string; qty?: string; unit?: string } = {};

  if (trimmedItem.length === 0) {
    errors.item = 'Item or description is required.';
  }
  if (!qtyResult.valid) {
    errors.qty = qtyResult.error;
  }
  if (!unitResult.valid) {
    errors.unit = unitResult.error;
  }

  if (errors.item !== undefined || !qtyResult.valid || !unitResult.valid) {
    return { valid: false, errors };
  }

  const qty = qtyResult.value;
  const unit = unitResult.value;
  const total = calculateLineTotal(qty, unit);

  return {
    valid: true,
    data: {
      type: input.type,
      item: trimmedItem,
      qty,
      unit,
      total,
    },
  };
}

/**
 * Computes a live preview total while typing, or null when inputs cannot yet form a valid number.
 */
export function computeLivePreviewTotal(rawQty: string, rawUnit: string): number | null {
  const qtyResult = parseQuantityInput(rawQty);
  const unitResult = parseUnitAmountInput(rawUnit);

  if (!qtyResult.valid || !unitResult.valid) {
    return null;
  }

  return calculateLineTotal(qtyResult.value, unitResult.value);
}

/**
 * Builds today's summary from pre-aggregated income and expense totals.
 */
export function buildTodayTotals(income: number, expense: number): TodayTotals {
  const normalizedIncome = roundCurrency(income);
  const normalizedExpense = roundCurrency(expense);
  return {
    income: normalizedIncome,
    expense: normalizedExpense,
    net: roundCurrency(normalizedIncome - normalizedExpense),
  };
}

/**
 * Builds the monthly summary (profit/loss status, absolute display amount, and month-end label).
 */
export function buildMonthTotals(
  income: number,
  expense: number,
  referenceDate: Date = new Date()
): MonthTotals {
  const normalizedIncome = roundCurrency(income);
  const normalizedExpense = roundCurrency(expense);
  const profitOrLoss = roundCurrency(normalizedIncome - normalizedExpense);
  const status = profitOrLoss >= 0 ? 'PROFIT' : 'LOSS';

  return {
    income: normalizedIncome,
    expense: normalizedExpense,
    profitOrLoss,
    status,
    displayAmount: roundCurrency(Math.abs(profitOrLoss)),
    periodLabel: getMonthPeriodLabel(referenceDate),
  };
}

/**
 * Pure domain calculation of today's totals from an array of ledger entries.
 */
export function calculateTodayTotals(
  entries: readonly LedgerEntry[],
  targetDate: string = formatLocalDateISO()
): TodayTotals {
  let income = 0;
  let expense = 0;

  for (const entry of entries) {
    if (entry.date !== targetDate) {
      continue;
    }
    if (entry.type === 'INCOME') {
      income += entry.total;
    } else if (entry.type === 'EXPENSE') {
      expense += entry.total;
    }
  }

  return buildTodayTotals(income, expense);
}

/**
 * Pure domain calculation of current month totals from an array of ledger entries.
 */
export function calculateMonthTotals(
  entries: readonly LedgerEntry[],
  referenceDate: Date = new Date()
): MonthTotals {
  const { startDate, endDate } = getMonthDateRange(referenceDate);
  let income = 0;
  let expense = 0;

  for (const entry of entries) {
    if (entry.date < startDate || entry.date > endDate) {
      continue;
    }
    if (entry.type === 'INCOME') {
      income += entry.total;
    } else if (entry.type === 'EXPENSE') {
      expense += entry.total;
    }
  }

  return buildMonthTotals(income, expense, referenceDate);
}
