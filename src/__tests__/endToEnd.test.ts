import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { getCurrencyConfig } from '@/src/constants/currency';
import { createLedgerRepository } from '@/src/database/repositoryFactory';
import { runMigrations } from '@/src/database/migrations';
import { validateTransactionInput, computeLivePreviewTotal } from '@/src/utils/calculations';
import { formatCurrency } from '@/src/utils/currency';
import { formatLocalDateISO, getMonthPeriodLabel } from '@/src/utils/date';
import { NodeSQLiteTestAdapter } from './sqliteTestAdapter';

describe('Daily Ledger End-to-End QA Scenarios', () => {
  const tempDirs: string[] = [];

  function createTempDbPath(): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'daily-ledger-e2e-'));
    tempDirs.push(dir);
    return path.join(dir, 'ledger.db');
  }

  afterEach(() => {
    for (const dir of tempDirs.splice(0, tempDirs.length)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('completes the full Section 41 E2E flow with persistence across restarts', async () => {
    const dbPath = createTempDbPath();
    const today = new Date(2026, 11, 14, 10, 30, 0);
    const todayISO = formatLocalDateISO(today);

    // STEP 1: Launch with empty database
    let conn = new NodeSQLiteTestAdapter(dbPath);
    await runMigrations(conn);
    let repo = createLedgerRepository(async () => conn);

    expect(await repo.getTodayTotals(today)).toEqual({ income: 0, expense: 0, net: 0 });
    expect(await repo.getMonthTotals(today)).toEqual({
      income: 0,
      expense: 0,
      profitOrLoss: 0,
      status: 'PROFIT',
      displayAmount: 0,
      periodLabel: 'MONTH SO FAR',
    });
    expect(await repo.getEntriesForMonth(today)).toEqual([]);
    expect(await repo.getCurrencyCode()).toBe('ETB');

    // STEP 2: Create INCOME Coffee 5 x 20 = 100
    const coffeeValidation = validateTransactionInput({
      type: 'INCOME',
      item: 'Coffee',
      qty: '5',
      unit: '20',
    });
    expect(coffeeValidation.valid).toBe(true);
    if (!coffeeValidation.valid) return;

    const coffee = await repo.createEntry({
      date: todayISO,
      ...coffeeValidation.data,
    });
    expect(coffee.total).toBe(100);

    // STEP 3: Create EXPENSE Milk 2 x 30 = 60 (stored positive)
    const milkValidation = validateTransactionInput({
      type: 'EXPENSE',
      item: 'Milk',
      qty: '2',
      unit: '30',
    });
    expect(milkValidation.valid).toBe(true);
    if (!milkValidation.valid) return;

    const milk = await repo.createEntry({
      date: todayISO,
      ...milkValidation.data,
    });
    expect(milk.unit).toBe(30);
    expect(milk.total).toBe(60);

    // STEP 4-7: Verify Today, Month, Ordering, and shared source of truth
    expect(await repo.getTodayTotals(today)).toEqual({ income: 100, expense: 60, net: 40 });
    expect(await repo.getMonthTotals(today)).toEqual({
      income: 100,
      expense: 60,
      profitOrLoss: 40,
      status: 'PROFIT',
      displayAmount: 40,
      periodLabel: 'MONTH SO FAR',
    });
    const listBeforeRestart = await repo.getEntriesForMonth(today);
    expect(listBeforeRestart.map((e) => e.item)).toEqual(['Milk', 'Coffee']);

    // STEP 8: Close & reopen DB (app restart)
    await conn.closeAsync();
    conn = new NodeSQLiteTestAdapter(dbPath);
    await runMigrations(conn);
    repo = createLedgerRepository(async () => conn);

    expect(await repo.getTodayTotals(today)).toEqual({ income: 100, expense: 60, net: 40 });
    expect(await repo.getMonthTotals(today)).toEqual({
      income: 100,
      expense: 60,
      profitOrLoss: 40,
      status: 'PROFIT',
      displayAmount: 40,
      periodLabel: 'MONTH SO FAR',
    });
    expect((await repo.getEntriesForMonth(today)).map((e) => e.id)).toEqual([milk.id, coffee.id]);

    // STEP 9: Delete Milk and verify recalculation
    expect(await repo.deleteEntry(milk.id)).toBe(true);
    expect(await repo.getTodayTotals(today)).toEqual({ income: 100, expense: 0, net: 100 });
    expect(await repo.getMonthTotals(today)).toEqual({
      income: 100,
      expense: 0,
      profitOrLoss: 100,
      status: 'PROFIT',
      displayAmount: 100,
      periodLabel: 'MONTH SO FAR',
    });

    // STEP 10: Restart again and verify Milk stays deleted
    await conn.closeAsync();
    conn = new NodeSQLiteTestAdapter(dbPath);
    await runMigrations(conn);
    repo = createLedgerRepository(async () => conn);

    const listAfterRestart = await repo.getEntriesForMonth(today);
    expect(listAfterRestart).toHaveLength(1);
    expect(listAfterRestart[0].id).toBe(coffee.id);

    // STEP 11-12: Mixed dates (earlier this month, previous month, previous year)
    await repo.createEntry({
      date: '2026-12-02',
      type: 'EXPENSE',
      item: 'Earlier Dec Expense',
      qty: 1,
      unit: 25,
      total: 25,
    });
    await repo.createEntry({
      date: '2026-11-28',
      type: 'INCOME',
      item: 'Prev Month Sale',
      qty: 1,
      unit: 5000,
      total: 5000,
    });
    await repo.createEntry({
      date: '2025-12-14',
      type: 'EXPENSE',
      item: 'Prev Year Expense',
      qty: 1,
      unit: 9000,
      total: 9000,
    });

    expect(await repo.getTodayTotals(today)).toEqual({ income: 100, expense: 0, net: 100 });
    expect(await repo.getMonthTotals(today)).toEqual({
      income: 100,
      expense: 25,
      profitOrLoss: 75,
      status: 'PROFIT',
      displayAmount: 75,
      periodLabel: 'MONTH SO FAR',
    });
    expect((await repo.getEntriesForMonth(today)).map((e) => e.item)).toEqual([
      'Coffee',
      'Earlier Dec Expense',
    ]);

    await conn.closeAsync();
  });

  it('handles profit/loss, multiple transactions, and selective deletion recalculations', async () => {
    const conn = new NodeSQLiteTestAdapter(':memory:');
    await runMigrations(conn);
    const repo = createLedgerRepository(async () => conn);
    const today = new Date(2026, 11, 14);
    const todayISO = formatLocalDateISO(today);

    const coffee = await repo.createEntry({
      date: todayISO,
      type: 'INCOME',
      item: 'Coffee',
      qty: 5,
      unit: 20,
      total: 100,
    });
    const tea = await repo.createEntry({
      date: todayISO,
      type: 'INCOME',
      item: 'Tea',
      qty: 3,
      unit: 10,
      total: 30,
    });
    const milk = await repo.createEntry({
      date: todayISO,
      type: 'EXPENSE',
      item: 'Milk',
      qty: 2,
      unit: 25,
      total: 50,
    });
    await repo.createEntry({
      date: todayISO,
      type: 'EXPENSE',
      item: 'Transport',
      qty: 1,
      unit: 20,
      total: 20,
    });

    expect(await repo.getTodayTotals(today)).toEqual({ income: 130, expense: 70, net: 60 });

    await repo.deleteEntry(milk.id);
    expect(await repo.getTodayTotals(today)).toEqual({ income: 130, expense: 20, net: 110 });

    await repo.deleteEntry(tea.id);
    expect(await repo.getTodayTotals(today)).toEqual({ income: 100, expense: 20, net: 80 });

    // Add large expense to test LOSS state & positive displayAmount
    await repo.createEntry({
      date: todayISO,
      type: 'EXPENSE',
      item: 'Equipment',
      qty: 1,
      unit: 130,
      total: 130,
    });

    expect(await repo.getTodayTotals(today)).toEqual({ income: 100, expense: 150, net: -50 });
    expect(await repo.getMonthTotals(today)).toEqual({
      income: 100,
      expense: 150,
      profitOrLoss: -50,
      status: 'LOSS',
      displayAmount: 50,
      periodLabel: 'MONTH SO FAR',
    });
    expect(coffee.id).toBeGreaterThan(0);

    await conn.closeAsync();
  });

  it('supports zero unit values, decimal precision, large numbers, and rejects invalid inputs', async () => {
    const conn = new NodeSQLiteTestAdapter(':memory:');
    await runMigrations(conn);
    const repo = createLedgerRepository(async () => conn);
    const todayISO = '2026-12-14';

    // Zero unit amount
    const zeroEntry = validateTransactionInput({
      type: 'INCOME',
      item: 'Promo Sample',
      qty: '1',
      unit: '0',
    });
    expect(zeroEntry.valid).toBe(true);
    if (zeroEntry.valid) {
      const saved = await repo.createEntry({ date: todayISO, ...zeroEntry.data });
      expect(saved.total).toBe(0);
    }

    // Decimal values
    const dec1 = validateTransactionInput({
      type: 'INCOME',
      item: 'Pastry',
      qty: '2',
      unit: '12.50',
    });
    const dec2 = validateTransactionInput({
      type: 'INCOME',
      item: 'Sticker',
      qty: '3',
      unit: '0.99',
    });
    expect(dec1.valid && dec1.data.total).toBe(25);
    expect(dec2.valid && dec2.data.total).toBe(2.97);

    // Large numbers
    const large = validateTransactionInput({
      type: 'INCOME',
      item: 'Wholesale Contract',
      qty: '100000',
      unit: '99999.99',
    });
    expect(large.valid).toBe(true);
    if (large.valid) {
      const savedLarge = await repo.createEntry({ date: todayISO, ...large.data });
      expect(savedLarge.total).toBe(9999999000);
      expect(formatCurrency(savedLarge.total, getCurrencyConfig('ETB'))).toBe(
        'ETB 9,999,999,000.00'
      );
    }

    // Invalid inputs never reach SQLite
    const invalidInputs = [
      { type: 'INCOME' as const, item: '', qty: '1', unit: '10' },
      { type: 'INCOME' as const, item: '   ', qty: '1', unit: '10' },
      { type: 'INCOME' as const, item: 'Coffee', qty: '1', unit: '' },
      { type: 'INCOME' as const, item: 'Coffee', qty: '0', unit: '10' },
      { type: 'INCOME' as const, item: 'Coffee', qty: '-1', unit: '10' },
      { type: 'INCOME' as const, item: 'Coffee', qty: 'abc', unit: '10' },
      { type: 'EXPENSE' as const, item: 'Milk', qty: '1', unit: '-5' },
      { type: 'EXPENSE' as const, item: 'Milk', qty: '1', unit: 'abc' },
    ];
    for (const invalid of invalidInputs) {
      expect(validateTransactionInput(invalid).valid).toBe(false);
    }

    // Direct repository constraint rejection wraps errors without exposing raw SQLite error text
    await expect(
      repo.createEntry({
        date: todayISO,
        type: 'INCOME',
        item: 'Bad Qty',
        qty: 0,
        unit: 10,
        total: 0,
      })
    ).rejects.toThrow('Quantity must be a whole number greater than 0.');

    await conn.closeAsync();
  });

  it('handles January/December year rollovers and month-end labels accurately', async () => {
    const conn = new NodeSQLiteTestAdapter(':memory:');
    await runMigrations(conn);
    const repo = createLedgerRepository(async () => conn);

    await repo.createEntry({
      date: '2026-12-31',
      type: 'INCOME',
      item: 'Year End Sale',
      qty: 1,
      unit: 400,
      total: 400,
    });
    await repo.createEntry({
      date: '2027-01-01',
      type: 'INCOME',
      item: 'New Year Sale',
      qty: 1,
      unit: 150,
      total: 150,
    });

    const dec31 = new Date(2026, 11, 31, 23, 55, 0);
    const jan1 = new Date(2027, 0, 1, 0, 5, 0);
    const jan31 = new Date(2027, 0, 31, 12, 0, 0);

    expect(getMonthPeriodLabel(dec31)).toBe('MONTH-END SUMMARY');
    expect(getMonthPeriodLabel(jan1)).toBe('MONTH SO FAR');
    expect(getMonthPeriodLabel(jan31)).toBe('MONTH-END SUMMARY');

    expect((await repo.getEntriesForMonth(dec31)).map((e) => e.item)).toEqual(['Year End Sale']);
    expect((await repo.getEntriesForMonth(jan1)).map((e) => e.item)).toEqual(['New Year Sale']);

    await conn.closeAsync();
  });

  it('verifies live total updates, default qty=1 income, profit/loss 300, and same-date ID ordering', async () => {
    // Section 7: Live total reactivity
    expect(computeLivePreviewTotal('4', '25')).toBe(100);
    expect(computeLivePreviewTotal('10', '25')).toBe(250);
    expect(computeLivePreviewTotal('10', '30')).toBe(300);
    expect(computeLivePreviewTotal('', '.5')).toBe(0.5);

    const conn = new NodeSQLiteTestAdapter(':memory:');
    await runMigrations(conn);
    const repo = createLedgerRepository(async () => conn);
    const today = new Date(2026, 11, 14);
    const todayISO = formatLocalDateISO(today);

    // Section 2: Empty quantity defaults to 1 (Coffee, qty='', unit=25 -> total=25)
    const defaultQtyIncome = validateTransactionInput({
      type: 'INCOME',
      item: 'Coffee',
      qty: '',
      unit: '25',
    });
    expect(defaultQtyIncome.valid).toBe(true);
    if (!defaultQtyIncome.valid) return;
    expect(defaultQtyIncome.data.qty).toBe(1);
    expect(defaultQtyIncome.data.total).toBe(25);

    const firstSameDate = await repo.createEntry({
      date: todayISO,
      ...defaultQtyIncome.data,
    });
    const secondSameDate = await repo.createEntry({
      date: todayISO,
      type: 'INCOME',
      item: 'Consulting',
      qty: 1,
      unit: 475,
      total: 475,
    });

    // Section 15: Newer ID appears first on identical date
    const ordered = await repo.getEntriesForMonth(today);
    expect(ordered.map((e) => e.id)).toEqual([secondSameDate.id, firstSameDate.id]);

    // Section 11: Income 500, Expense 200 -> PROFIT 300
    const exp200 = await repo.createEntry({
      date: todayISO,
      type: 'EXPENSE',
      item: 'Supplies',
      qty: 1,
      unit: 200,
      total: 200,
    });
    expect(await repo.getMonthTotals(today)).toEqual({
      income: 500,
      expense: 200,
      profitOrLoss: 300,
      status: 'PROFIT',
      displayAmount: 300,
      periodLabel: 'MONTH SO FAR',
    });

    // Section 12: Income 200, Expense 500 -> LOSS 300 (positive displayAmount)
    await repo.deleteEntry(secondSameDate.id); // income now 25
    await repo.createEntry({
      date: todayISO,
      type: 'INCOME',
      item: 'Tea',
      qty: 1,
      unit: 175,
      total: 175,
    }); // income now 200
    await repo.createEntry({
      date: todayISO,
      type: 'EXPENSE',
      item: 'Rent',
      qty: 1,
      unit: 300,
      total: 300,
    }); // expense now 500
    expect(exp200.id).toBeGreaterThan(0);

    expect(await repo.getMonthTotals(today)).toEqual({
      income: 200,
      expense: 500,
      profitOrLoss: -300,
      status: 'LOSS',
      displayAmount: 300,
      periodLabel: 'MONTH SO FAR',
    });

    await conn.closeAsync();
  });

  it('completes Simple Income/Expense and Itemized Income/Expense flows (Section 50 Tests A-D)', async () => {
    const conn = new NodeSQLiteTestAdapter(':memory:');
    await runMigrations(conn);
    const repo = createLedgerRepository(async () => conn);
    const today = new Date(2026, 11, 14);
    const todayISO = formatLocalDateISO(today);

    // TEST A — Simple Income (Coffee, Amount 100 -> qty=1, unit=100, total=100)
    const testA = validateTransactionInput({
      type: 'INCOME',
      item: 'Coffee',
      qty: '1',
      unit: '100',
    });
    expect(testA).toEqual({
      valid: true,
      data: { type: 'INCOME', item: 'Coffee', qty: 1, unit: 100, total: 100 },
    });
    if (testA.valid) {
      const savedA = await repo.createEntry({ date: todayISO, ...testA.data });
      expect(savedA.qty).toBe(1);
      expect(savedA.unit).toBe(100);
      expect(savedA.total).toBe(100);
    }

    // TEST B — Simple Expense (Transport, Amount 50 -> qty=1, unit=50, total=50)
    const testB = validateTransactionInput({
      type: 'EXPENSE',
      item: 'Transport',
      qty: '1',
      unit: '50',
    });
    expect(testB).toEqual({
      valid: true,
      data: { type: 'EXPENSE', item: 'Transport', qty: 1, unit: 50, total: 50 },
    });
    if (testB.valid) {
      const savedB = await repo.createEntry({ date: todayISO, ...testB.data });
      expect(savedB.qty).toBe(1);
      expect(savedB.unit).toBe(50);
      expect(savedB.total).toBe(50);
    }

    expect(await repo.getTodayTotals(today)).toEqual({
      income: 100,
      expense: 50,
      net: 50,
    });

    // TEST C — Itemized Income (Coffee, qty=5, unit=20 -> total=100)
    const testC = validateTransactionInput({
      type: 'INCOME',
      item: 'Coffee',
      qty: '5',
      unit: '20',
    });
    expect(testC).toEqual({
      valid: true,
      data: { type: 'INCOME', item: 'Coffee', qty: 5, unit: 20, total: 100 },
    });
    if (testC.valid) {
      const savedC = await repo.createEntry({ date: todayISO, ...testC.data });
      expect(savedC.qty).toBe(5);
      expect(savedC.unit).toBe(20);
      expect(savedC.total).toBe(100);
    }

    // TEST D — Itemized Expense (Boxes, qty=3, unit=15 -> total=45)
    const testD = validateTransactionInput({
      type: 'EXPENSE',
      item: 'Boxes',
      qty: '3',
      unit: '15',
    });
    expect(testD).toEqual({
      valid: true,
      data: { type: 'EXPENSE', item: 'Boxes', qty: 3, unit: 15, total: 45 },
    });
    if (testD.valid) {
      const savedD = await repo.createEntry({ date: todayISO, ...testD.data });
      expect(savedD.qty).toBe(3);
      expect(savedD.unit).toBe(15);
      expect(savedD.total).toBe(45);
    }

    expect(await repo.getTodayTotals(today)).toEqual({
      income: 200,
      expense: 95,
      net: 105,
    });
    expect(await repo.getMonthTotals(today)).toEqual({
      income: 200,
      expense: 95,
      profitOrLoss: 105,
      status: 'PROFIT',
      displayAmount: 105,
      periodLabel: 'MONTH SO FAR',
    });

    await conn.closeAsync();
  });
});
