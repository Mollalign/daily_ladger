import { useCallback, useState } from 'react';
import type { LedgerEntry } from '@/src/types/ledger';

export function useTransactions() {
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [entryToDelete, setEntryToDelete] = useState<LedgerEntry | null>(null);

  const requestDelete = useCallback((entry: LedgerEntry) => {
    setEntryToDelete(entry);
  }, []);

  const cancelDelete = useCallback(() => {
    setEntryToDelete(null);
  }, []);

  return {
    entries,
    setEntries,
    entryToDelete,
    requestDelete,
    cancelDelete,
  };
}
