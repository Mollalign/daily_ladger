import { describe, expect, it } from 'vitest';
import { getCurrencyConfig } from '@/src/constants/currency';
import type { LedgerEntry } from '@/src/types/ledger';
import {
  calculateLineTotal,
  calculateMonthTotals,
  calculateTodayTotals,
  computeLivePreviewTotal,
  validateTransactionInput,
} from '@/src/utils/calculations';
import { formatAmountNumber, formatCurrency } from '@/src/utils/currency';
import { formatEntriesAsCsv } from '@/src/utils/export';
import {
  formatActivityDate,
  formatDashboardDate,
  formatEntryDate,
  formatEntryDateLong,
  formatLocalDateISO,
  formatMonthYear,
  formatShortMonthDay,
  getMonthDateRange,
  getMonthPeriodLabel,
  isLastDayOfMonth,
} from '@/src/utils/date';

describe('Daily Ledger business calculations & validation', () => {
  it('calculates quantity × unit amount accurately', () => {
    expect(calculateLineTotal(5, 20)).toBe(100);
    expect(calculateLineTotal(3, 0.1)).toBe(0.3);
    expect(calculateLineTotal(1, 250.75)).toBe(250.75);
  });

  it('defaults empty quantity to 1 when validating', () => {
    const result = validateTransactionInput({
      type: 'INCOME',
      item: '  Coffee  ',
      qty: '   ',
      unit: '20',
    });

    expect(result).toEqual({
      valid: true,
      data: {
        type: 'INCOME',
        item: 'Coffee',
        qty: 1,
        unit: 20,
        total: 20,
      },
    });
  });

  it('computes live total preview while typing and handles empty quantity as 1', () => {
    expect(computeLivePreviewTotal('4', '25')).toBe(100);
    expect(computeLivePreviewTotal('', '25.50')).toBe(25.5);
    expect(computeLivePreviewTotal('5', '')).toBeNull();
    expect(computeLivePreviewTotal('0', '25')).toBeNull();
    expect(computeLivePreviewTotal('2', '-10')).toBeNull();
  });

  it('rejects invalid quantities (zero, negative, decimal, non-numeric)', () => {
    for (const badQty of ['0', '-1', '1.5', 'abc', '1e2', '2 3']) {
      const result = validateTransactionInput({
        type: 'INCOME',
        item: 'Notebook',
        qty: badQty,
        unit: '10',
      });
      expect(result.valid).toBe(false);
      if (!result.valid) {
        expect(result.errors.qty).toBeDefined();
      }
    }
  });

  it('rejects negative and malformed unit amounts', () => {
    for (const badUnit of ['', '   ', '-5', '-0.01', 'abc', '12.3.4', '1e4', '.']) {
      const result = validateTransactionInput({
        type: 'EXPENSE',
        item: 'Milk',
        qty: '2',
        unit: badUnit,
      });
      expect(result.valid).toBe(false);
      if (!result.valid) {
        expect(result.errors.unit).toBeDefined();
      }
    }
  });

  it('rejects empty or whitespace-only item descriptions', () => {
    const result = validateTransactionInput({
      type: 'INCOME',
      item: '   ',
      qty: '1',
      unit: '50',
    });

    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.item).toBe('Item or description is required.');
    }
  });

  it('calculates today income, expense, and net correctly', () => {
    const entries: LedgerEntry[] = [
      { id: 1, date: '2026-12-14', type: 'INCOME', item: 'Sales', qty: 5, unit: 100, total: 500 },
      {
        id: 2,
        date: '2026-12-14',
        type: 'EXPENSE',
        item: 'Supplies',
        qty: 2,
        unit: 100,
        total: 200,
      },
      {
        id: 3,
        date: '2026-12-13',
        type: 'INCOME',
        item: 'Yesterday',
        qty: 1,
        unit: 900,
        total: 900,
      },
    ];

    expect(calculateTodayTotals(entries, '2026-12-14')).toEqual({
      income: 500,
      expense: 200,
      net: 300,
    });
  });

  it('calculates monthly income, expense, and PROFIT when income >= expense', () => {
    const referenceDate = new Date(2026, 11, 14, 10, 0, 0);
    const entries: LedgerEntry[] = [
      {
        id: 1,
        date: '2026-12-01',
        type: 'INCOME',
        item: 'Invoice A',
        qty: 1,
        unit: 10000,
        total: 10000,
      },
      { id: 2, date: '2026-12-10', type: 'EXPENSE', item: 'Rent', qty: 1, unit: 7000, total: 7000 },
      {
        id: 3,
        date: '2026-11-30',
        type: 'EXPENSE',
        item: 'Last month',
        qty: 1,
        unit: 5000,
        total: 5000,
      },
    ];

    expect(calculateMonthTotals(entries, referenceDate)).toEqual({
      income: 10000,
      expense: 7000,
      profitOrLoss: 3000,
      status: 'PROFIT',
      displayAmount: 3000,
      periodLabel: 'MONTH SO FAR',
    });
  });

  it('calculates monthly LOSS with positive displayAmount when expense > income', () => {
    const referenceDate = new Date(2026, 11, 14, 10, 0, 0);
    const entries: LedgerEntry[] = [
      { id: 1, date: '2026-12-02', type: 'INCOME', item: 'Sales', qty: 1, unit: 5000, total: 5000 },
      {
        id: 2,
        date: '2026-12-05',
        type: 'EXPENSE',
        item: 'Equipment',
        qty: 1,
        unit: 7000,
        total: 7000,
      },
    ];

    expect(calculateMonthTotals(entries, referenceDate)).toEqual({
      income: 5000,
      expense: 7000,
      profitOrLoss: -2000,
      status: 'LOSS',
      displayAmount: 2000,
      periodLabel: 'MONTH SO FAR',
    });
  });
});

describe('Date, month-end label, and currency utilities', () => {
  it('detects month-end accurately including leap years', () => {
    expect(isLastDayOfMonth(new Date(2026, 11, 31))).toBe(true);
    expect(getMonthPeriodLabel(new Date(2026, 11, 31))).toBe('MONTH-END SUMMARY');

    expect(isLastDayOfMonth(new Date(2026, 11, 14))).toBe(false);
    expect(getMonthPeriodLabel(new Date(2026, 11, 14))).toBe('MONTH SO FAR');

    // Leap year February
    expect(isLastDayOfMonth(new Date(2024, 1, 28))).toBe(false);
    expect(isLastDayOfMonth(new Date(2024, 1, 29))).toBe(true);
    // Non-leap year February
    expect(isLastDayOfMonth(new Date(2026, 1, 28))).toBe(true);
  });

  it('formats local dates cleanly without UTC midnight shift', () => {
    const lateNight = new Date(2026, 11, 14, 23, 59, 59);
    expect(formatLocalDateISO(lateNight)).toBe('2026-12-14');
    expect(getMonthDateRange(lateNight)).toEqual({
      yearMonth: '2026-12',
      startDate: '2026-12-01',
      endDate: '2026-12-31',
    });
    expect(formatEntryDate('2026-12-14')).toBe('14 Dec 2026');
    expect(formatEntryDateLong('2026-12-14')).toBe('December 14, 2026');
    expect(formatActivityDate('2026-12-14', lateNight)).toBe('Today');
    expect(formatActivityDate('2026-12-13', lateNight)).toBe('Yesterday');
    expect(formatActivityDate('2026-12-01', lateNight)).toBe('Dec 1, 2026');
    expect(formatMonthYear(lateNight)).toBe('December 2026');
    expect(formatShortMonthDay(lateNight)).toBe('Dec 14');
    expect(formatDashboardDate(lateNight)).toBe('Monday, December 14');
  });

  it('formats currency using ETB by default and supports USD, EUR, and GBP', () => {
    expect(formatCurrency(1250)).toBe('ETB 1,250.00');
    expect(formatCurrency(-200)).toBe('-ETB 200.00');
    expect(formatAmountNumber(20)).toBe('20.00');

    expect(formatCurrency(1250, getCurrencyConfig('USD'))).toBe('$1,250.00');
    expect(formatCurrency(-200, getCurrencyConfig('USD'))).toBe('-$200.00');
    expect(formatCurrency(150, getCurrencyConfig('EUR'))).toBe('€150.00');
    expect(formatCurrency(99.5, getCurrencyConfig('GBP'))).toBe('£99.50');
    expect(getCurrencyConfig('UNKNOWN').code).toBe('ETB');
  });

  it('formats ledger entries as CSV and escapes quotes/commas', () => {
    const csv = formatEntriesAsCsv([
      {
        id: 1,
        date: '2026-12-14',
        type: 'INCOME',
        item: 'Coffee, "Special"',
        qty: 5,
        unit: 20,
        total: 100,
      },
    ]);

    expect(csv).toBe(
      'Date,Type,Item,Quantity,Unit,Total\n2026-12-14,INCOME,"Coffee, ""Special""",5,20.00,100.00'
    );
  });
});
