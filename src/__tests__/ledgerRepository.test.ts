import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createLedgerRepository, type LedgerRepository } from '@/src/database/repositoryFactory';
import { runMigrations } from '@/src/database/migrations';
import { createOnboardingStorage } from '@/src/storage/onboardingFactory';
import { NodeSQLiteTestAdapter } from './sqliteTestAdapter';

describe('Ledger SQLite Repository', () => {
  let adapter: NodeSQLiteTestAdapter;
  let repo: LedgerRepository;

  beforeEach(async () => {
    adapter = new NodeSQLiteTestAdapter(':memory:');
    await runMigrations(adapter);
    repo = createLedgerRepository(async () => adapter);
  });

  afterEach(async () => {
    await adapter.closeAsync();
  });

  it('inserts income and expense entries and preserves positive unit/total for expenses', async () => {
    const coffee = await repo.createEntry({
      date: '2026-12-14',
      type: 'INCOME',
      item: 'Coffee',
      qty: 5,
      unit: 20,
      total: 100,
    });

    const milk = await repo.createEntry({
      date: '2026-12-14',
      type: 'EXPENSE',
      item: 'Milk purchase',
      qty: 2,
      unit: 30,
      total: 60,
    });

    expect(coffee.id).toBeGreaterThan(0);
    expect(coffee.total).toBe(100);
    expect(milk.unit).toBe(30);
    expect(milk.total).toBe(60);
    expect(milk.type).toBe('EXPENSE');
  });

  it('sorts current month entries by date DESC, id DESC and filters out other months', async () => {
    await repo.createEntry({
      date: '2026-11-28',
      type: 'INCOME',
      item: 'November Sale',
      qty: 1,
      unit: 500,
      total: 500,
    });
    const dec10First = await repo.createEntry({
      date: '2026-12-10',
      type: 'INCOME',
      item: 'Dec 10 First',
      qty: 1,
      unit: 100,
      total: 100,
    });
    const dec10Second = await repo.createEntry({
      date: '2026-12-10',
      type: 'EXPENSE',
      item: 'Dec 10 Second',
      qty: 1,
      unit: 40,
      total: 40,
    });
    const dec14 = await repo.createEntry({
      date: '2026-12-14',
      type: 'INCOME',
      item: 'Dec 14 Latest',
      qty: 2,
      unit: 50,
      total: 100,
    });

    const entries = await repo.getEntriesForMonth(new Date(2026, 11, 14));
    expect(entries.map((e) => e.id)).toEqual([dec14.id, dec10Second.id, dec10First.id]);
    expect(entries.some((e) => e.item === 'November Sale')).toBe(false);
  });

  it('calculates today totals, monthly totals, and type-filtered totals accurately', async () => {
    await repo.createEntry({
      date: '2026-12-14',
      type: 'INCOME',
      item: 'Today Sale',
      qty: 5,
      unit: 100,
      total: 500,
    });
    await repo.createEntry({
      date: '2026-12-14',
      type: 'EXPENSE',
      item: 'Today Expense',
      qty: 2,
      unit: 100,
      total: 200,
    });
    await repo.createEntry({
      date: '2026-12-05',
      type: 'INCOME',
      item: 'Earlier This Month',
      qty: 1,
      unit: 9500,
      total: 9500,
    });
    await repo.createEntry({
      date: '2026-12-05',
      type: 'EXPENSE',
      item: 'Earlier Expense',
      qty: 1,
      unit: 6800,
      total: 6800,
    });
    await repo.createEntry({
      date: '2026-11-30',
      type: 'EXPENSE',
      item: 'Previous Month Expense',
      qty: 1,
      unit: 9000,
      total: 9000,
    });

    const refDate = new Date(2026, 11, 14);
    const todayTotals = await repo.getTodayTotals(refDate);
    expect(todayTotals).toEqual({ income: 500, expense: 200, net: 300 });

    const monthTotals = await repo.getMonthTotals(refDate);
    expect(monthTotals).toEqual({
      income: 10000,
      expense: 7000,
      profitOrLoss: 3000,
      status: 'PROFIT',
      displayAmount: 3000,
      periodLabel: 'MONTH SO FAR',
    });

    const dec14Entries = await repo.getEntriesByDate('2026-12-14');
    expect(dec14Entries).toHaveLength(2);

    const incomeTotal = await repo.getIncomeTotal('2026-12-01', '2026-12-31');
    const expenseTotal = await repo.getExpenseTotal('2026-12-01', '2026-12-31');
    expect(incomeTotal).toBe(10000);
    expect(expenseTotal).toBe(7000);
  });

  it('deletes an entry and updates today and monthly totals accordingly', async () => {
    const sale = await repo.createEntry({
      date: '2026-12-14',
      type: 'INCOME',
      item: 'Sale 1',
      qty: 1,
      unit: 500,
      total: 500,
    });
    const expense = await repo.createEntry({
      date: '2026-12-14',
      type: 'EXPENSE',
      item: 'Rent',
      qty: 1,
      unit: 700,
      total: 700,
    });

    const refDate = new Date(2026, 11, 14);
    expect((await repo.getMonthTotals(refDate)).status).toBe('LOSS');
    expect((await repo.getMonthTotals(refDate)).displayAmount).toBe(200);

    const deleted = await repo.deleteEntry(expense.id);
    expect(deleted).toBe(true);

    const deletingMissing = await repo.deleteEntry(expense.id);
    expect(deletingMissing).toBe(false);

    const entries = await repo.getEntriesForMonth(refDate);
    expect(entries).toHaveLength(1);
    expect(entries[0].id).toBe(sale.id);

    expect(await repo.getTodayTotals(refDate)).toEqual({
      income: 500,
      expense: 0,
      net: 500,
    });
    expect(await repo.getMonthTotals(refDate)).toEqual({
      income: 500,
      expense: 0,
      profitOrLoss: 500,
      status: 'PROFIT',
      displayAmount: 500,
      periodLabel: 'MONTH SO FAR',
    });
  });

  it('persists entries across database close and reopen on disk', async () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'daily-ledger-test-'));
    const dbFile = path.join(tempDir, 'ledger.db');

    try {
      const firstConnection = new NodeSQLiteTestAdapter(dbFile);
      await runMigrations(firstConnection);
      const firstRepo = createLedgerRepository(async () => firstConnection);

      await firstRepo.createEntry({
        date: '2026-12-14',
        type: 'INCOME',
        item: 'Persisted Coffee',
        qty: 3,
        unit: 15,
        total: 45,
      });
      await firstRepo.setCurrencyCode('EUR');
      await firstRepo.setThemeMode('dark');
      await firstRepo.setHasCompletedOnboarding(true);
      await firstConnection.closeAsync();

      const secondConnection = new NodeSQLiteTestAdapter(dbFile);
      await runMigrations(secondConnection);
      const secondRepo = createLedgerRepository(async () => secondConnection);

      const entries = await secondRepo.getEntriesForMonth(new Date(2026, 11, 14));
      expect(entries).toHaveLength(1);
      expect(entries[0].item).toBe('Persisted Coffee');
      expect(entries[0].total).toBe(45);
      expect(await secondRepo.getCurrencyCode()).toBe('EUR');
      expect(await secondRepo.getThemeMode()).toBe('dark');
      expect(await secondRepo.getHasCompletedOnboarding()).toBe(true);

      await secondConnection.closeAsync();
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('defaults currency preference to ETB and updates between ETB, USD, EUR, and GBP', async () => {
    expect(await repo.getCurrencyCode()).toBe('ETB');

    for (const code of ['USD', 'EUR', 'GBP', 'ETB'] as const) {
      await repo.setCurrencyCode(code);
      expect(await repo.getCurrencyCode()).toBe(code);
    }
  });

  it('lists all entries across months, counts them, and clears entries while preserving currency', async () => {
    await repo.setCurrencyCode('USD');
    await repo.createEntry({
      date: '2026-11-10',
      type: 'INCOME',
      item: 'November Sale',
      qty: 1,
      unit: 100,
      total: 100,
    });
    await repo.createEntry({
      date: '2026-12-14',
      type: 'EXPENSE',
      item: 'December Supplies',
      qty: 2,
      unit: 25,
      total: 50,
    });

    expect(await repo.getTotalEntryCount()).toBe(2);
    const all = await repo.getAllEntries();
    expect(all.map((e) => e.item)).toEqual(['December Supplies', 'November Sale']);

    const clearedCount = await repo.clearAllEntries();
    expect(clearedCount).toBe(2);
    expect(await repo.getTotalEntryCount()).toBe(0);
    expect(await repo.getAllEntries()).toEqual([]);
    expect(await repo.getCurrencyCode()).toBe('USD');
  });

  it('defaults theme preference to light mode and persists switching to dark mode', async () => {
    expect(await repo.getThemeMode()).toBe('light');

    await repo.setThemeMode('dark');
    expect(await repo.getThemeMode()).toBe('dark');

    await repo.setThemeMode('light');
    expect(await repo.getThemeMode()).toBe('light');
  });

  it('defaults onboarding completion to false, persists completion across clearAllEntries, and resets cleanly', async () => {
    const onboarding = createOnboardingStorage(repo);

    expect(await onboarding.loadOnboardingCompleted()).toBe(false);

    await onboarding.markOnboardingCompleted();
    expect(await onboarding.loadOnboardingCompleted()).toBe(true);

    await repo.createEntry({
      date: '2026-12-14',
      type: 'INCOME',
      item: 'Post-onboarding sale',
      qty: 2,
      unit: 50,
      total: 100,
    });
    expect(await repo.getTotalEntryCount()).toBe(1);

    // Clearing ledger records must not clear the onboarding preference.
    await repo.clearAllEntries();
    expect(await repo.getTotalEntryCount()).toBe(0);
    expect(await onboarding.loadOnboardingCompleted()).toBe(true);

    // Dev reset brings back first-install onboarding.
    await onboarding.resetOnboarding();
    expect(await onboarding.loadOnboardingCompleted()).toBe(false);
  });
});
