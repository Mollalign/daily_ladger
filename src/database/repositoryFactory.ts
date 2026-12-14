import { getCurrencyConfig, type SupportedCurrencyCode } from '@/src/constants/currency';
import {
  CURRENCY_SETTING_KEY,
  ENTRIES_TABLE,
  ONBOARDING_COMPLETED_SETTING_KEY,
  SETTINGS_TABLE,
  THEME_SETTING_KEY,
} from '@/src/constants/database';
import { resolveThemeMode, type ThemeMode } from '@/src/theme/colors';
import type {
  CreateEntryInput,
  LedgerEntry,
  MonthTotals,
  TodayTotals,
  TransactionType,
} from '@/src/types/ledger';
import { buildMonthTotals, buildTodayTotals, calculateLineTotal } from '@/src/utils/calculations';
import { roundCurrency } from '@/src/utils/currency';
import { formatLocalDateISO, getMonthDateRange } from '@/src/utils/date';
import type { SQLiteExecutor } from './types';

interface EntryRow {
  id: number;
  date: string;
  type: TransactionType;
  item: string;
  qty: number;
  unit: number;
  total: number;
}

interface AggregateTotalsRow {
  income: number | null;
  expense: number | null;
}

interface SingleTotalRow {
  total: number | null;
}

interface SettingValueRow {
  value: string;
}

interface CountRow {
  count: number;
}

export interface LedgerRepository {
  createEntry(input: CreateEntryInput): Promise<LedgerEntry>;
  deleteEntry(id: number): Promise<boolean>;
  getAllEntries(): Promise<LedgerEntry[]>;
  getTotalEntryCount(): Promise<number>;
  clearAllEntries(): Promise<number>;
  getEntriesForMonth(referenceDate?: Date): Promise<LedgerEntry[]>;
  getEntriesByDate(dateISO: string): Promise<LedgerEntry[]>;
  getTodayTotals(referenceDate?: Date): Promise<TodayTotals>;
  getMonthTotals(referenceDate?: Date): Promise<MonthTotals>;
  getIncomeTotal(startDate: string, endDate: string): Promise<number>;
  getExpenseTotal(startDate: string, endDate: string): Promise<number>;
  getCurrencyCode(): Promise<SupportedCurrencyCode>;
  setCurrencyCode(code: SupportedCurrencyCode): Promise<void>;
  getThemeMode(): Promise<ThemeMode>;
  setThemeMode(mode: ThemeMode): Promise<void>;
  getHasCompletedOnboarding(): Promise<boolean>;
  setHasCompletedOnboarding(completed: boolean): Promise<void>;
}

function mapRowToEntry(row: EntryRow): LedgerEntry {
  return {
    id: row.id,
    date: row.date,
    type: row.type,
    item: row.item,
    qty: row.qty,
    unit: roundCurrency(row.unit),
    total: roundCurrency(row.total),
  };
}

function logDevDatabaseError(operation: string, error: unknown): void {
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    console.error(`[DailyLedger] Database error during ${operation}:`, error);
  }
}

/**
 * Creates a repository instance bound to a database provider.
 * Kept free of React Native / Expo runtime imports so it can also be tested
 * directly against Node's SQLite engine.
 */
export function createLedgerRepository(getDb: () => Promise<SQLiteExecutor>): LedgerRepository {
  async function createEntry(input: CreateEntryInput): Promise<LedgerEntry> {
    const trimmedItem = input.item.trim();
    if (!trimmedItem) {
      throw new Error('Item description cannot be empty.');
    }
    if (!Number.isInteger(input.qty) || input.qty <= 0) {
      throw new Error('Quantity must be a whole number greater than 0.');
    }
    if (!Number.isFinite(input.unit) || input.unit < 0) {
      throw new Error('Unit amount cannot be negative.');
    }

    const normalizedUnit = roundCurrency(input.unit);
    const computedTotal = calculateLineTotal(input.qty, normalizedUnit);

    try {
      const db = await getDb();
      const result = await db.runAsync(
        `INSERT INTO ${ENTRIES_TABLE} (date, type, item, qty, unit, total)
         VALUES (?, ?, ?, ?, ?, ?);`,
        [input.date, input.type, trimmedItem, input.qty, normalizedUnit, computedTotal]
      );

      const inserted = await db.getFirstAsync<EntryRow>(
        `SELECT id, date, type, item, qty, unit, total
         FROM ${ENTRIES_TABLE}
         WHERE id = ?;`,
        [result.lastInsertRowId]
      );

      if (!inserted) {
        return {
          id: result.lastInsertRowId,
          date: input.date,
          type: input.type,
          item: trimmedItem,
          qty: input.qty,
          unit: normalizedUnit,
          total: computedTotal,
        };
      }

      return mapRowToEntry(inserted);
    } catch (error) {
      logDevDatabaseError('createEntry', error);
      throw new Error('Could not save transaction. Please try again.');
    }
  }

  async function deleteEntry(id: number): Promise<boolean> {
    try {
      const db = await getDb();
      const result = await db.runAsync(`DELETE FROM ${ENTRIES_TABLE} WHERE id = ?;`, [id]);
      return result.changes > 0;
    } catch (error) {
      logDevDatabaseError('deleteEntry', error);
      throw new Error('Could not delete transaction. Please try again.');
    }
  }

  async function getAllEntries(): Promise<LedgerEntry[]> {
    try {
      const db = await getDb();
      const rows = await db.getAllAsync<EntryRow>(
        `SELECT id, date, type, item, qty, unit, total
         FROM ${ENTRIES_TABLE}
         ORDER BY date DESC, id DESC;`,
        []
      );
      return rows.map(mapRowToEntry);
    } catch (error) {
      logDevDatabaseError('getAllEntries', error);
      throw new Error('Could not load ledger records.');
    }
  }

  async function getTotalEntryCount(): Promise<number> {
    try {
      const db = await getDb();
      const row = await db.getFirstAsync<CountRow>(
        `SELECT COUNT(*) AS count FROM ${ENTRIES_TABLE};`,
        []
      );
      return row?.count ?? 0;
    } catch (error) {
      logDevDatabaseError('getTotalEntryCount', error);
      throw new Error('Could not count ledger records.');
    }
  }

  async function clearAllEntries(): Promise<number> {
    try {
      const db = await getDb();
      const result = await db.runAsync(`DELETE FROM ${ENTRIES_TABLE};`, []);
      return result.changes;
    } catch (error) {
      logDevDatabaseError('clearAllEntries', error);
      throw new Error('Could not clear ledger records.');
    }
  }

  async function getEntriesForMonth(referenceDate: Date = new Date()): Promise<LedgerEntry[]> {
    const { startDate, endDate } = getMonthDateRange(referenceDate);
    try {
      const db = await getDb();
      const rows = await db.getAllAsync<EntryRow>(
        `SELECT id, date, type, item, qty, unit, total
         FROM ${ENTRIES_TABLE}
         WHERE date >= ? AND date <= ?
         ORDER BY date DESC, id DESC;`,
        [startDate, endDate]
      );
      return rows.map(mapRowToEntry);
    } catch (error) {
      logDevDatabaseError('getEntriesForMonth', error);
      throw new Error('Could not load monthly transactions.');
    }
  }

  async function getEntriesByDate(dateISO: string): Promise<LedgerEntry[]> {
    try {
      const db = await getDb();
      const rows = await db.getAllAsync<EntryRow>(
        `SELECT id, date, type, item, qty, unit, total
         FROM ${ENTRIES_TABLE}
         WHERE date = ?
         ORDER BY id DESC;`,
        [dateISO]
      );
      return rows.map(mapRowToEntry);
    } catch (error) {
      logDevDatabaseError('getEntriesByDate', error);
      throw new Error('Could not load transactions for the selected date.');
    }
  }

  async function getTodayTotals(referenceDate: Date = new Date()): Promise<TodayTotals> {
    const todayISO = formatLocalDateISO(referenceDate);
    try {
      const db = await getDb();
      const row = await db.getFirstAsync<AggregateTotalsRow>(
        `SELECT
           COALESCE(SUM(CASE WHEN type = 'INCOME' THEN total ELSE 0 END), 0) AS income,
           COALESCE(SUM(CASE WHEN type = 'EXPENSE' THEN total ELSE 0 END), 0) AS expense
         FROM ${ENTRIES_TABLE}
         WHERE date = ?;`,
        [todayISO]
      );
      return buildTodayTotals(row?.income ?? 0, row?.expense ?? 0);
    } catch (error) {
      logDevDatabaseError('getTodayTotals', error);
      throw new Error("Could not calculate today's totals.");
    }
  }

  async function getMonthTotals(referenceDate: Date = new Date()): Promise<MonthTotals> {
    const { startDate, endDate } = getMonthDateRange(referenceDate);
    try {
      const db = await getDb();
      const row = await db.getFirstAsync<AggregateTotalsRow>(
        `SELECT
           COALESCE(SUM(CASE WHEN type = 'INCOME' THEN total ELSE 0 END), 0) AS income,
           COALESCE(SUM(CASE WHEN type = 'EXPENSE' THEN total ELSE 0 END), 0) AS expense
         FROM ${ENTRIES_TABLE}
         WHERE date >= ? AND date <= ?;`,
        [startDate, endDate]
      );
      return buildMonthTotals(row?.income ?? 0, row?.expense ?? 0, referenceDate);
    } catch (error) {
      logDevDatabaseError('getMonthTotals', error);
      throw new Error('Could not calculate monthly totals.');
    }
  }

  async function getTotalByType(
    type: TransactionType,
    startDate: string,
    endDate: string
  ): Promise<number> {
    try {
      const db = await getDb();
      const row = await db.getFirstAsync<SingleTotalRow>(
        `SELECT COALESCE(SUM(total), 0) AS total
         FROM ${ENTRIES_TABLE}
         WHERE type = ? AND date >= ? AND date <= ?;`,
        [type, startDate, endDate]
      );
      return roundCurrency(row?.total ?? 0);
    } catch (error) {
      logDevDatabaseError(`getTotalByType(${type})`, error);
      throw new Error('Could not calculate totals.');
    }
  }

  async function getCurrencyCode(): Promise<SupportedCurrencyCode> {
    try {
      const db = await getDb();
      const row = await db.getFirstAsync<SettingValueRow>(
        `SELECT value FROM ${SETTINGS_TABLE} WHERE key = ?;`,
        [CURRENCY_SETTING_KEY]
      );
      return getCurrencyConfig(row?.value).code;
    } catch (error) {
      logDevDatabaseError('getCurrencyCode', error);
      throw new Error('Could not load currency preference.');
    }
  }

  async function setCurrencyCode(code: SupportedCurrencyCode): Promise<void> {
    const validCode = getCurrencyConfig(code).code;
    try {
      const db = await getDb();
      await db.runAsync(
        `INSERT INTO ${SETTINGS_TABLE} (key, value)
         VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value;`,
        [CURRENCY_SETTING_KEY, validCode]
      );
    } catch (error) {
      logDevDatabaseError('setCurrencyCode', error);
      throw new Error('Could not save currency preference.');
    }
  }

  async function getThemeMode(): Promise<ThemeMode> {
    try {
      const db = await getDb();
      const row = await db.getFirstAsync<SettingValueRow>(
        `SELECT value FROM ${SETTINGS_TABLE} WHERE key = ?;`,
        [THEME_SETTING_KEY]
      );
      return resolveThemeMode(row?.value);
    } catch (error) {
      logDevDatabaseError('getThemeMode', error);
      throw new Error('Could not load theme preference.');
    }
  }

  async function setThemeMode(mode: ThemeMode): Promise<void> {
    const validMode = resolveThemeMode(mode);
    try {
      const db = await getDb();
      await db.runAsync(
        `INSERT INTO ${SETTINGS_TABLE} (key, value)
         VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value;`,
        [THEME_SETTING_KEY, validMode]
      );
    } catch (error) {
      logDevDatabaseError('setThemeMode', error);
      throw new Error('Could not save theme preference.');
    }
  }

  async function getHasCompletedOnboarding(): Promise<boolean> {
    try {
      const db = await getDb();
      const row = await db.getFirstAsync<SettingValueRow>(
        `SELECT value FROM ${SETTINGS_TABLE} WHERE key = ?;`,
        [ONBOARDING_COMPLETED_SETTING_KEY]
      );
      return row?.value === 'true';
    } catch (error) {
      logDevDatabaseError('getHasCompletedOnboarding', error);
      throw new Error('Could not load onboarding preference.');
    }
  }

  async function setHasCompletedOnboarding(completed: boolean): Promise<void> {
    const serializedValue = completed ? 'true' : 'false';
    try {
      const db = await getDb();
      await db.runAsync(
        `INSERT INTO ${SETTINGS_TABLE} (key, value)
         VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value;`,
        [ONBOARDING_COMPLETED_SETTING_KEY, serializedValue]
      );
    } catch (error) {
      logDevDatabaseError('setHasCompletedOnboarding', error);
      throw new Error('Could not save onboarding preference.');
    }
  }

  return {
    createEntry,
    deleteEntry,
    getAllEntries,
    getTotalEntryCount,
    clearAllEntries,
    getEntriesForMonth,
    getEntriesByDate,
    getTodayTotals,
    getMonthTotals,
    getIncomeTotal: (startDate: string, endDate: string) =>
      getTotalByType('INCOME', startDate, endDate),
    getExpenseTotal: (startDate: string, endDate: string) =>
      getTotalByType('EXPENSE', startDate, endDate),
    getCurrencyCode,
    setCurrencyCode,
    getThemeMode,
    setThemeMode,
    getHasCompletedOnboarding,
    setHasCompletedOnboarding,
  };
}
