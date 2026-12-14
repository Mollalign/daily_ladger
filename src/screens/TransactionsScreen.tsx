import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AddTransactionBar } from '@/src/components/AddTransactionBar';
import { AppHeader } from '@/src/components/AppHeader';
import { EmptyState } from '@/src/components/EmptyState';
import { FeedbackBanner } from '@/src/components/FeedbackBanner';
import { SegmentedControl, type SegmentedOption } from '@/src/components/SegmentedControl';
import { TransactionRow } from '@/src/components/TransactionRow';
import { useLedgerContext } from '@/src/providers/LedgerProvider';
import { radius, spacing, touchTarget, typography, useTheme, type ThemePalette } from '@/src/theme';
import type { LedgerEntry, TransactionType } from '@/src/types/ledger';

type TypeFilter = 'ALL' | TransactionType;

const FILTER_OPTIONS: readonly SegmentedOption<TypeFilter>[] = [
  { value: 'ALL', label: 'All', tone: 'neutral', accessibilityLabel: 'Show all transactions' },
  {
    value: 'INCOME',
    label: 'Income',
    tone: 'income',
    accessibilityLabel: 'Filter by income transactions',
  },
  {
    value: 'EXPENSE',
    label: 'Expense',
    tone: 'expense',
    accessibilityLabel: 'Filter by expense transactions',
  },
];

export function TransactionsScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const {
    currentDate,
    entries,
    currency,
    isRefreshing,
    feedback,
    refresh,
    openAddForm,
    requestDelete,
    dismissFeedback,
  } = useLedgerContext();

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL');

  const filteredEntries = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (typeFilter !== 'ALL' && entry.type !== typeFilter) {
        return false;
      }
      if (normalizedQuery && !entry.item.toLowerCase().includes(normalizedQuery)) {
        return false;
      }
      return true;
    });
  }, [entries, searchQuery, typeFilter]);

  const hasActiveFilter = searchQuery.trim().length > 0 || typeFilter !== 'ALL';
  const subtitle = `${entries.length} ${entries.length === 1 ? 'entry' : 'entries'} this month`;

  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setTypeFilter('ALL');
  }, []);

  const clearSearch = useCallback(() => {
    setSearchQuery('');
  }, []);

  const keyExtractor = useCallback((item: LedgerEntry) => String(item.id), []);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<LedgerEntry>) => (
      <TransactionRow
        entry={item}
        currency={currency}
        referenceDate={currentDate}
        onRequestDelete={requestDelete}
      />
    ),
    [currency, currentDate, requestDelete]
  );

  const listHeader = useMemo(
    () => (
      <View>
        {feedback ? <FeedbackBanner feedback={feedback} onDismiss={dismissFeedback} /> : null}
        {filteredEntries.length > 0 ? (
          <Text style={styles.hintText}>Long-press a row or tap the trash icon to delete</Text>
        ) : null}
      </View>
    ),
    [dismissFeedback, feedback, filteredEntries.length, styles.hintText]
  );

  const listEmpty = useMemo(
    () =>
      entries.length > 0 && hasActiveFilter ? (
        <EmptyState
          title="No matching transactions"
          subtitle="Try adjusting your search text or transaction filter."
          actionLabel="Clear Filters"
          onActionPress={clearFilters}
        />
      ) : (
        <EmptyState />
      ),
    [clearFilters, entries.length, hasActiveFilter]
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader title="Transactions" subtitle={subtitle} />

      <View style={styles.controlsSection}>
        <View
          style={[
            styles.searchBar,
            { borderColor: isSearchFocused ? colors.primary : colors.border },
          ]}>
          <Ionicons
            name="search"
            size={18}
            color={isSearchFocused ? colors.primary : colors.textSecondary}
          />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            placeholder="Search transactions..."
            placeholderTextColor={colors.textSecondary}
            style={styles.searchInput}
            returnKeyType="search"
            accessibilityLabel="Search current month transactions"
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={clearSearch}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Clear search">
              <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          ) : null}
        </View>

        <SegmentedControl
          options={FILTER_OPTIONS}
          value={typeFilter}
          onChange={setTypeFilter}
          compact
        />
      </View>

      <FlatList
        style={styles.list}
        data={filteredEntries}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={12}
        maxToRenderPerBatch={10}
        windowSize={7}
        removeClippedSubviews={Platform.OS === 'android'}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
      />

      <AddTransactionBar onPress={openAddForm} />
    </SafeAreaView>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    controlsSection: {
      backgroundColor: colors.background,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: spacing.sm,
      gap: spacing.sm,
    },
    searchBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      borderWidth: 1.5,
      paddingHorizontal: spacing.md,
      minHeight: touchTarget.minHeight,
    },
    searchInput: {
      ...typography.body,
      color: colors.textPrimary,
      flex: 1,
      paddingVertical: spacing.xs,
    },
    list: {
      flex: 1,
      backgroundColor: colors.background,
    },
    listContent: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.sm,
      paddingBottom: spacing.xxl,
      flexGrow: 1,
    },
    hintText: {
      ...typography.caption,
      color: colors.textMuted,
      marginBottom: spacing.sm,
    },
  });
}
