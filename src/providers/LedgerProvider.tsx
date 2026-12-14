import React, { createContext, useCallback, useContext, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DeleteConfirmation } from '@/src/components/DeleteConfirmation';
import { ErrorStateView } from '@/src/components/ErrorStateView';
import { LoadingView } from '@/src/components/LoadingView';
import { TransactionForm } from '@/src/components/TransactionForm';
import { useLedger } from '@/src/hooks/useLedger';
import { colors } from '@/src/theme';

type LedgerContextValue = ReturnType<typeof useLedger> & {
  openAddForm: () => void;
  closeAddForm: () => void;
};

const LedgerContext = createContext<LedgerContextValue | null>(null);

/**
 * Provides shared SQLite-backed ledger state and global transaction modals
 * across all tabs without duplicating database queries on tab switches.
 */
export function LedgerProvider({ children }: { children: React.ReactNode }) {
  const ledger = useLedger();
  const [isFormVisible, setIsFormVisible] = useState(false);

  const openAddForm = useCallback(() => {
    setIsFormVisible(true);
  }, []);

  const closeAddForm = useCallback(() => {
    setIsFormVisible(false);
  }, []);

  if (ledger.isInitializing) {
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: colors.background }}
        edges={['top', 'bottom']}>
        <LoadingView />
      </SafeAreaView>
    );
  }

  if (ledger.initError) {
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: colors.background }}
        edges={['top', 'bottom']}>
        <ErrorStateView message={ledger.initError} onRetry={ledger.retryInit} />
      </SafeAreaView>
    );
  }

  return (
    <LedgerContext.Provider
      value={{
        ...ledger,
        openAddForm,
        closeAddForm,
      }}>
      {children}

      <TransactionForm
        visible={isFormVisible}
        isSaving={ledger.isSaving}
        currency={ledger.currency}
        onClose={closeAddForm}
        onSubmit={ledger.addTransaction}
      />

      <DeleteConfirmation
        entry={ledger.entryToDelete}
        isDeleting={ledger.isDeleting}
        currency={ledger.currency}
        onCancel={ledger.cancelDelete}
        onConfirm={ledger.confirmDelete}
      />
    </LedgerContext.Provider>
  );
}

export function useLedgerContext(): LedgerContextValue {
  const ctx = useContext(LedgerContext);
  if (!ctx) {
    throw new Error('useLedgerContext must be used inside a LedgerProvider.');
  }
  return ctx;
}
