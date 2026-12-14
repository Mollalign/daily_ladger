import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AddTransactionButton } from '@/src/components/AddTransactionButton';
import { DashboardHeader } from '@/src/components/DashboardHeader';
import { DeleteConfirmation } from '@/src/components/DeleteConfirmation';
import { ErrorStateView } from '@/src/components/ErrorStateView';
import { FeedbackBanner } from '@/src/components/FeedbackBanner';
import { LoadingView } from '@/src/components/LoadingView';
import { MonthSummary } from '@/src/components/MonthSummary';
import { TodaySummary } from '@/src/components/TodaySummary';
import { TransactionForm } from '@/src/components/TransactionForm';
import { TransactionList } from '@/src/components/TransactionList';
import { useLedger } from '@/src/hooks/useLedger';
import { colors } from '@/src/theme';

export function HomeScreen() {
  const {
    currentDate,
    entries,
    todayTotals,
    monthTotals,
    isInitializing,
    isRefreshing,
    isSaving,
    isDeleting,
    initError,
    entryToDelete,
    feedback,
    retryInit,
    refresh,
    addTransaction,
    requestDelete,
    cancelDelete,
    confirmDelete,
    dismissFeedback,
  } = useLedger();

  const [isFormVisible, setIsFormVisible] = useState(false);

  const openForm = () => setIsFormVisible(true);
  const closeForm = () => setIsFormVisible(false);

  if (isInitializing) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <LoadingView />
      </SafeAreaView>
    );
  }

  if (initError) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ErrorStateView message={initError} onRetry={retryInit} />
      </SafeAreaView>
    );
  }

  const listHeader = (
    <View>
      <DashboardHeader currentDate={currentDate} />
      {feedback ? <FeedbackBanner feedback={feedback} onDismiss={dismissFeedback} /> : null}
      <TodaySummary totals={todayTotals} />
      <MonthSummary totals={monthTotals} />
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.content}>
        <TransactionList
          entries={entries}
          isRefreshing={isRefreshing}
          onRefresh={refresh}
          onRequestDelete={requestDelete}
          onAddPress={openForm}
          listHeader={listHeader}
        />
      </View>

      <AddTransactionButton onPress={openForm} />

      <TransactionForm
        visible={isFormVisible}
        isSaving={isSaving}
        onClose={closeForm}
        onSubmit={addTransaction}
      />

      <DeleteConfirmation
        entry={entryToDelete}
        isDeleting={isDeleting}
        onCancel={cancelDelete}
        onConfirm={confirmDelete}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
  },
});
