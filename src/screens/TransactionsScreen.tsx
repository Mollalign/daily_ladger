import React from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AddTransactionBar } from '@/src/components/AddTransactionBar';
import { EmptyState } from '@/src/components/EmptyState';
import { FeedbackBanner } from '@/src/components/FeedbackBanner';
import { ScreenHeader } from '@/src/components/ScreenHeader';
import { TransactionCard } from '@/src/components/TransactionCard';
import { useLedgerContext } from '@/src/providers/LedgerProvider';
import { colors, spacing, typography } from '@/src/theme';
import type { LedgerEntry } from '@/src/types/ledger';

export function TransactionsScreen() {
  const {
    entries,
    currency,
    isRefreshing,
    feedback,
    refresh,
    openAddForm,
    requestDelete,
    dismissFeedback,
  } = useLedgerContext();

  const subtitle = `${entries.length} ${entries.length === 1 ? 'entry' : 'entries'} this month`;

  const renderItem = ({ item }: ListRenderItemInfo<LedgerEntry>) => (
    <TransactionCard entry={item} currency={currency} onRequestDelete={requestDelete} />
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader title="Transactions" subtitle={subtitle} />

      <FlatList
        style={styles.list}
        data={entries}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListHeaderComponent={
          <View>
            {feedback ? <FeedbackBanner feedback={feedback} onDismiss={dismissFeedback} /> : null}
            {entries.length > 0 ? (
              <Text style={styles.hintText}>Press and hold any transaction to delete it</Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={<EmptyState />}
      />

      <AddTransactionBar onPress={openAddForm} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  list: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    flexGrow: 1,
  },
  hintText: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
});
