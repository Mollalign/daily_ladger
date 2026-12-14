/**
 * Supported ledger transaction categories.
 * Must match the SQLite CHECK constraint on `entries.type`.
 */
export type TransactionType = 'INCOME' | 'EXPENSE';

/**
 * Domain model representing a persisted row in the `entries` table.
 */
export interface LedgerEntry {
  id: number;
  /** Local calendar date stored in YYYY-MM-DD format. */
  date: string;
  type: TransactionType;
  item: string;
  qty: number;
  unit: number;
  total: number;
}

/**
 * Validated payload used to insert a new entry into SQLite.
 */
export interface CreateEntryInput {
  date: string;
  type: TransactionType;
  item: string;
  qty: number;
  unit: number;
  total: number;
}

/**
 * Aggregated totals for a single local day (today).
 */
export interface TodayTotals {
  income: number;
  expense: number;
  net: number;
}

/**
 * Monthly summary label reflecting whether today is the final day of the month.
 */
export type MonthPeriodLabel = 'MONTH SO FAR' | 'MONTH-END SUMMARY';

/**
 * Profit/loss status for the current month.
 */
export type ProfitLossStatus = 'PROFIT' | 'LOSS';

/**
 * Aggregated totals for the current calendar month.
 */
export interface MonthTotals {
  income: number;
  expense: number;
  profitOrLoss: number;
  status: ProfitLossStatus;
  displayAmount: number;
  periodLabel: MonthPeriodLabel;
}

/**
 * Field-level validation errors for the transaction entry form.
 */
export interface TransactionFormErrors {
  item?: string;
  qty?: string;
  unit?: string;
}

/**
 * Result of validating raw string inputs from the transaction form.
 */
export type TransactionValidationResult =
  | {
      valid: true;
      data: {
        type: TransactionType;
        item: string;
        qty: number;
        unit: number;
        total: number;
      };
    }
  | {
      valid: false;
      errors: TransactionFormErrors;
    };

/**
 * Transient user feedback message shown after save, delete, or failure.
 */
export interface FeedbackMessage {
  id: number;
  kind: 'success' | 'error';
  message: string;
}
