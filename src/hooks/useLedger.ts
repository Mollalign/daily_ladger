import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import {
  DEFAULT_CURRENCY,
  getCurrencyConfig,
  type CurrencyConfig,
  type SupportedCurrencyCode,
} from '@/src/constants/currency';
import { initializeDatabase } from '@/src/database/database';
import {
  clearAllEntries,
  createEntry,
  deleteEntry,
  getAllEntries,
  getCurrencyCode,
  getEntriesForMonth,
  getMonthTotals,
  getTodayTotals,
  getTotalEntryCount,
  setCurrencyCode,
} from '@/src/database/ledgerRepository';
import type { FeedbackMessage, TransactionFormErrors, TransactionType } from '@/src/types/ledger';
import { validateTransactionInput } from '@/src/utils/calculations';
import { formatLocalDateISO } from '@/src/utils/date';
import { formatEntriesAsCsv } from '@/src/utils/export';
import { useDashboardTotals } from './useDashboardTotals';
import { useTransactions } from './useTransactions';

export type SaveTransactionResult =
  { ok: true } | { ok: false; errors?: TransactionFormErrors; message?: string };

const FEEDBACK_DURATION_MS = 3200;

export function useLedger() {
  const { currentDate, todayTotals, monthTotals, applyTotals } = useDashboardTotals();
  const { entries, setEntries, entryToDelete, requestDelete, cancelDelete } = useTransactions();

  const [isInitializing, setIsInitializing] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);
  const [currency, setCurrency] = useState<CurrencyConfig>(DEFAULT_CURRENCY);
  const [totalEntryCount, setTotalEntryCount] = useState(0);

  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const feedbackCounterRef = useRef(0);
  const isMountedRef = useRef(true);

  const clearFeedbackTimer = useCallback(() => {
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }
  }, []);

  const showFeedback = useCallback(
    (kind: FeedbackMessage['kind'], message: string) => {
      clearFeedbackTimer();
      feedbackCounterRef.current += 1;
      const nextId = feedbackCounterRef.current;
      setFeedback({ id: nextId, kind, message });
      feedbackTimerRef.current = setTimeout(() => {
        if (isMountedRef.current) {
          setFeedback((current) => (current?.id === nextId ? null : current));
        }
      }, FEEDBACK_DURATION_MS);
    },
    [clearFeedbackTimer]
  );

  const dismissFeedback = useCallback(() => {
    clearFeedbackTimer();
    setFeedback(null);
  }, [clearFeedbackTimer]);

  const loadLedgerState = useCallback(async () => {
    const now = new Date();
    const [monthEntries, nextTodayTotals, nextMonthTotals, savedCurrencyCode, allCount] =
      await Promise.all([
        getEntriesForMonth(now),
        getTodayTotals(now),
        getMonthTotals(now),
        getCurrencyCode(),
        getTotalEntryCount(),
      ]);

    if (!isMountedRef.current) {
      return;
    }

    setEntries(monthEntries);
    applyTotals(nextTodayTotals, nextMonthTotals, now);
    setCurrency(getCurrencyConfig(savedCurrencyCode));
    setTotalEntryCount(allCount);
  }, [applyTotals, setEntries]);

  const runInitialLoad = useCallback(async () => {
    try {
      await initializeDatabase();
      await loadLedgerState();
    } catch (error) {
      if (isMountedRef.current) {
        const message =
          error instanceof Error ? error.message : 'Unable to open the local ledger database.';
        setInitError(message);
      }
    } finally {
      if (isMountedRef.current) {
        setIsInitializing(false);
      }
    }
  }, [loadLedgerState]);

  const retryInit = useCallback(async () => {
    setIsInitializing(true);
    setInitError(null);
    await runInitialLoad();
  }, [runInitialLoad]);

  useEffect(() => {
    isMountedRef.current = true;
    void runInitialLoad();

    return () => {
      isMountedRef.current = false;
      clearFeedbackTimer();
    };
  }, [clearFeedbackTimer, runInitialLoad]);

  useEffect(() => {
    let previousState: AppStateStatus = AppState.currentState;
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (previousState !== 'active' && nextState === 'active' && !isInitializing && !initError) {
        void loadLedgerState().catch(() => {
          if (isMountedRef.current) {
            showFeedback('error', 'Failed to refresh ledger data.');
          }
        });
      }
      previousState = nextState;
    });

    return () => {
      subscription.remove();
    };
  }, [initError, isInitializing, loadLedgerState, showFeedback]);

  const refresh = useCallback(async () => {
    if (isRefreshing || isInitializing) {
      return;
    }
    setIsRefreshing(true);
    try {
      await loadLedgerState();
    } catch {
      showFeedback('error', 'Could not refresh ledger data.');
    } finally {
      if (isMountedRef.current) {
        setIsRefreshing(false);
      }
    }
  }, [isInitializing, isRefreshing, loadLedgerState, showFeedback]);

  const refreshIfDateChanged = useCallback(async () => {
    if (isInitializing || initError) {
      return;
    }
    const todayISO = formatLocalDateISO(new Date());
    const currentISO = formatLocalDateISO(currentDate);
    if (todayISO !== currentISO) {
      await loadLedgerState().catch(() => undefined);
    }
  }, [currentDate, initError, isInitializing, loadLedgerState]);

  const addTransaction = useCallback(
    async (input: {
      type: TransactionType;
      item: string;
      qty: string;
      unit: string;
    }): Promise<SaveTransactionResult> => {
      const validation = validateTransactionInput(input);
      if (!validation.valid) {
        return { ok: false, errors: validation.errors };
      }

      setIsSaving(true);
      try {
        const now = new Date();
        const localDate = formatLocalDateISO(now);

        await createEntry({
          date: localDate,
          type: validation.data.type,
          item: validation.data.item,
          qty: validation.data.qty,
          unit: validation.data.unit,
          total: validation.data.total,
        });

        await loadLedgerState();
        const label = validation.data.type === 'INCOME' ? 'Income' : 'Expense';
        showFeedback('success', `${label} saved successfully.`);
        return { ok: true };
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Could not save transaction.';
        showFeedback('error', message);
        return { ok: false, message };
      } finally {
        if (isMountedRef.current) {
          setIsSaving(false);
        }
      }
    },
    [loadLedgerState, showFeedback]
  );

  const confirmDelete = useCallback(async () => {
    if (!entryToDelete || isDeleting) {
      return;
    }

    setIsDeleting(true);
    try {
      const deleted = await deleteEntry(entryToDelete.id);
      await loadLedgerState();
      cancelDelete();
      if (deleted) {
        showFeedback('success', 'Record deleted.');
      } else {
        showFeedback('error', 'Record could not be found.');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not delete record.';
      showFeedback('error', message);
    } finally {
      if (isMountedRef.current) {
        setIsDeleting(false);
      }
    }
  }, [cancelDelete, entryToDelete, isDeleting, loadLedgerState, showFeedback]);

  const changeCurrency = useCallback(
    async (code: SupportedCurrencyCode) => {
      const nextCurrency = getCurrencyConfig(code);
      try {
        await setCurrencyCode(nextCurrency.code);
        if (isMountedRef.current) {
          setCurrency(nextCurrency);
          showFeedback('success', `Currency changed to ${nextCurrency.code}.`);
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Could not update currency.';
        if (isMountedRef.current) {
          showFeedback('error', message);
        }
      }
    },
    [showFeedback]
  );

  const exportLedgerCsv = useCallback(async (): Promise<string | null> => {
    try {
      const allEntries = await getAllEntries();
      if (allEntries.length === 0) {
        showFeedback('error', 'No transactions to export yet.');
        return null;
      }
      return formatEntriesAsCsv(allEntries);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not export records.';
      if (isMountedRef.current) {
        showFeedback('error', message);
      }
      return null;
    }
  }, [showFeedback]);

  const clearAllTransactions = useCallback(async (): Promise<boolean> => {
    if (isClearing) {
      return false;
    }
    setIsClearing(true);
    try {
      const removed = await clearAllEntries();
      await loadLedgerState();
      if (isMountedRef.current) {
        showFeedback(
          'success',
          removed > 0
            ? `Cleared ${removed} ${removed === 1 ? 'record' : 'records'}.`
            : 'Ledger is already empty.'
        );
      }
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not clear records.';
      if (isMountedRef.current) {
        showFeedback('error', message);
      }
      return false;
    } finally {
      if (isMountedRef.current) {
        setIsClearing(false);
      }
    }
  }, [isClearing, loadLedgerState, showFeedback]);

  return {
    currentDate,
    entries,
    totalEntryCount,
    todayTotals,
    monthTotals,
    currency,
    isInitializing,
    isRefreshing,
    isSaving,
    isDeleting,
    isClearing,
    initError,
    entryToDelete,
    feedback,
    retryInit,
    refresh,
    refreshIfDateChanged,
    addTransaction,
    changeCurrency,
    exportLedgerCsv,
    clearAllTransactions,
    requestDelete,
    cancelDelete,
    confirmDelete,
    dismissFeedback,
  };
}
