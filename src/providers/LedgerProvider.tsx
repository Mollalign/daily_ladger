import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Platform, StatusBar, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ConfirmDialog } from '@/src/components/ConfirmDialog';
import { ErrorStateView } from '@/src/components/ErrorStateView';
import { TransactionForm } from '@/src/components/TransactionForm';
import { useLedger } from '@/src/hooks/useLedger';
import { getThemePalette, ThemeProvider } from '@/src/theme';

type LedgerContextValue = ReturnType<typeof useLedger> & {
  openAddForm: () => void;
  closeAddForm: () => void;
};

const LedgerContext = createContext<LedgerContextValue | null>(null);

/**
 * Provides shared SQLite-backed ledger state, active Light/Dark theme,
 * native splash dismissal once initialization settles, system bar sync,
 * and global transaction modals across all routes.
 */
export function LedgerProvider({ children }: { children: React.ReactNode }) {
  const ledger = useLedger();
  const [isFormVisible, setIsFormVisible] = useState(false);
  const splashHiddenRef = useRef(false);

  const activeColors = getThemePalette(ledger.themeMode);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      void SystemUI.setBackgroundColorAsync(activeColors.surface).catch(() => undefined);
    }
  }, [activeColors.surface]);

  const hideNativeSplash = useCallback(() => {
    if (splashHiddenRef.current) {
      return;
    }
    splashHiddenRef.current = true;
    if (Platform.OS !== 'web') {
      void SplashScreen.hideAsync().catch(() => undefined);
    }
  }, []);

  useEffect(() => {
    if (!ledger.isInitializing) {
      const frame = requestAnimationFrame(() => {
        hideNativeSplash();
      });
      return () => cancelAnimationFrame(frame);
    }
    return undefined;
  }, [hideNativeSplash, ledger.isInitializing]);

  const openAddForm = useCallback(() => {
    setIsFormVisible(true);
  }, []);

  const closeAddForm = useCallback(() => {
    setIsFormVisible(false);
  }, []);

  const statusBarElement = (
    <StatusBar
      barStyle={ledger.themeMode === 'dark' ? 'light-content' : 'dark-content'}
      backgroundColor={activeColors.background}
      translucent={false}
    />
  );

  const contextValue = useMemo<LedgerContextValue>(
    () => ({
      ...ledger,
      openAddForm,
      closeAddForm,
    }),
    [closeAddForm, ledger, openAddForm]
  );

  // Keep matching background rendered underneath the native splash screen until
  // SQLite, onboarding preference, and totals finish loading.
  if (ledger.isInitializing) {
    return (
      <ThemeProvider mode={ledger.themeMode}>
        {statusBarElement}
        <View style={{ flex: 1, backgroundColor: activeColors.background }} />
      </ThemeProvider>
    );
  }

  if (ledger.initError) {
    return (
      <ThemeProvider mode={ledger.themeMode}>
        {statusBarElement}
        <SafeAreaView
          onLayout={hideNativeSplash}
          style={{ flex: 1, backgroundColor: activeColors.background }}
          edges={['top', 'bottom']}>
          <ErrorStateView message={ledger.initError} onRetry={ledger.retryInit} />
        </SafeAreaView>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider mode={ledger.themeMode}>
      {statusBarElement}
      <LedgerContext.Provider value={contextValue}>
        <View
          onLayout={hideNativeSplash}
          style={{ flex: 1, backgroundColor: activeColors.background }}>
          {children}
        </View>

        <TransactionForm
          visible={isFormVisible}
          isSaving={ledger.isSaving}
          currency={ledger.currency}
          onClose={closeAddForm}
          onSubmit={ledger.addTransaction}
        />

        <ConfirmDialog
          entry={ledger.entryToDelete}
          isDeleting={ledger.isDeleting}
          currency={ledger.currency}
          onCancel={ledger.cancelDelete}
          onConfirm={ledger.confirmDelete}
        />
      </LedgerContext.Provider>
    </ThemeProvider>
  );
}

export function useLedgerContext(): LedgerContextValue {
  const ctx = useContext(LedgerContext);
  if (!ctx) {
    throw new Error('useLedgerContext must be used inside a LedgerProvider.');
  }
  return ctx;
}
