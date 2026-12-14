import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '@/src/components/EmptyState';
import { FeedbackBanner } from '@/src/components/FeedbackBanner';
import { ScreenHeader } from '@/src/components/ScreenHeader';
import { TransactionCard } from '@/src/components/TransactionCard';
import { useLedgerContext } from '@/src/providers/LedgerProvider';
import { colors, radius, spacing, typography } from '@/src/theme';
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
      <ScreenHeader
        title="Transactions"
        subtitle={subtitle}
        rightAction={
          <Pressable
            onPress={openAddForm}
            style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
            accessibilityRole="button"
            accessibilityLabel="Add transaction">
            <Ionicons name="add" size={18} color={colors.textOnAccent} />
            <Text style={styles.addButtonText}>Add</Text>
          </Pressable>
        }
      />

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
        ListEmptyComponent={<EmptyState onAddPress={openAddForm} />}
      />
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
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    minHeight: 38,
  },
  addButtonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  addButtonText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.textOnAccent,
  },
  hintText: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
});
