import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DashboardHeader } from '@/src/components/DashboardHeader';
import { EmptyState } from '@/src/components/EmptyState';
import { FeedbackBanner } from '@/src/components/FeedbackBanner';
import { MonthSummary } from '@/src/components/MonthSummary';
import { TodaySummary } from '@/src/components/TodaySummary';
import { TransactionCard } from '@/src/components/TransactionCard';
import { useLedgerContext } from '@/src/providers/LedgerProvider';
import { colors, radius, spacing, touchTarget, typography } from '@/src/theme';

const RECENT_PREVIEW_LIMIT = 5;

export function HomeScreen() {
  const router = useRouter();
  const {
    currentDate,
    entries,
    todayTotals,
    monthTotals,
    currency,
    isRefreshing,
    feedback,
    refresh,
    openAddForm,
    requestDelete,
    dismissFeedback,
  } = useLedgerContext();

  const recentEntries = entries.slice(0, RECENT_PREVIEW_LIMIT);
  const hasMoreEntries = entries.length > RECENT_PREVIEW_LIMIT;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <DashboardHeader currentDate={currentDate} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }>
        {feedback ? <FeedbackBanner feedback={feedback} onDismiss={dismissFeedback} /> : null}

        <TodaySummary totals={todayTotals} currency={currency} />
        <MonthSummary totals={monthTotals} currency={currency} />

        <View style={styles.transactionsHeader}>
          <View style={styles.transactionsTitleGroup}>
            <Text style={styles.sectionTitle} accessibilityRole="header">
              Current Month Transactions
            </Text>
            <Text style={styles.countText}>
              {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
            </Text>
          </View>

          {entries.length > 0 ? (
            <Pressable
              onPress={openAddForm}
              style={({ pressed }) => [
                styles.quickAddButton,
                pressed && styles.quickAddButtonPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Add transaction">
              <Ionicons name="add" size={16} color={colors.textOnAccent} />
              <Text style={styles.quickAddText}>Add</Text>
            </Pressable>
          ) : null}
        </View>

        {entries.length === 0 ? (
          <EmptyState onAddPress={openAddForm} />
        ) : (
          <View>
            {recentEntries.map((entry) => (
              <TransactionCard
                key={entry.id}
                entry={entry}
                currency={currency}
                onRequestDelete={requestDelete}
              />
            ))}

            {hasMoreEntries ? (
              <Pressable
                onPress={() => router.push('/transactions')}
                style={({ pressed }) => [
                  styles.viewAllButton,
                  pressed && styles.viewAllButtonPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={`View all ${entries.length} transactions`}>
                <Text style={styles.viewAllText}>View all {entries.length} transactions</Text>
                <Ionicons name="chevron-forward" size={16} color={colors.primary} />
              </Pressable>
            ) : null}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scrollView: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  transactionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  transactionsTitleGroup: {
    flex: 1,
  },
  sectionTitle: {
    ...typography.heading,
    fontSize: 17,
    color: colors.textPrimary,
  },
  countText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  quickAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    minHeight: 36,
  },
  quickAddButtonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  quickAddText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.textOnAccent,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: touchTarget.minHeight,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.xs,
  },
  viewAllButtonPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  viewAllText: {
    ...typography.subheading,
    color: colors.primary,
  },
});
