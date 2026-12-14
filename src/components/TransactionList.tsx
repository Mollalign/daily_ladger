import React from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { colors, spacing, typography } from '@/src/theme';
import type { LedgerEntry } from '@/src/types/ledger';
import { EmptyState } from './EmptyState';
import { TransactionCard } from './TransactionCard';

interface TransactionListProps {
  entries: LedgerEntry[];
  isRefreshing: boolean;
  onRefresh: () => void;
  onRequestDelete: (entry: LedgerEntry) => void;
  onAddPress: () => void;
  listHeader: React.ReactElement;
}

export function TransactionList({
  entries,
  isRefreshing,
  onRefresh,
  onRequestDelete,
  onAddPress,
  listHeader,
}: TransactionListProps) {
  const renderItem = ({ item }: ListRenderItemInfo<LedgerEntry>) => (
    <TransactionCard entry={item} onRequestDelete={onRequestDelete} />
  );

  return (
    <FlatList
      data={entries}
      keyExtractor={(item) => String(item.id)}
      renderItem={renderItem}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
      ListHeaderComponent={
        <View>
          {listHeader}
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle} accessibilityRole="header">
              Current Month Transactions
            </Text>
            <Text style={styles.countText}>
              {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
            </Text>
          </View>
          {entries.length > 0 ? (
            <Text style={styles.hintText}>Press and hold any transaction to delete it</Text>
          ) : null}
        </View>
      }
      ListEmptyComponent={<EmptyState onAddPress={onAddPress} />}
    />
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  sectionTitle: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  countText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  hintText: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.md,
  },
});
