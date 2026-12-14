import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useMemo } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AddTransactionBar } from '@/src/components/AddTransactionBar';
import { AppHeader } from '@/src/components/AppHeader';
import { EmptyState } from '@/src/components/EmptyState';
import { FeedbackBanner } from '@/src/components/FeedbackBanner';
import { MonthSummary } from '@/src/components/MonthSummary';
import { SectionHeader } from '@/src/components/SectionHeader';
import { StatusBadge } from '@/src/components/StatusBadge';
import { TodaySummary } from '@/src/components/TodaySummary';
import { TransactionRow } from '@/src/components/TransactionRow';
import { useLedgerContext } from '@/src/providers/LedgerProvider';
import { spacing, useTheme, type ThemePalette } from '@/src/theme';
import { formatDashboardDate } from '@/src/utils/date';

const RECENT_PREVIEW_LIMIT = 5;

export function HomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const {
    currentDate,
    entries,
    todayTotals,
    monthTotals,
    currency,
    isRefreshing,
    feedback,
    refresh,
    refreshIfDateChanged,
    openAddForm,
    requestDelete,
    dismissFeedback,
  } = useLedgerContext();

  useFocusEffect(
    useCallback(() => {
      void refreshIfDateChanged();
    }, [refreshIfDateChanged])
  );

  const recentEntries = useMemo(() => entries.slice(0, RECENT_PREVIEW_LIMIT), [entries]);
  const handleViewAll = useCallback(() => {
    router.push('/transactions');
  }, [router]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader
        title="Daily Ledger"
        subtitle={formatDashboardDate(currentDate)}
        showBrandIcon
        rightSlot={
          <StatusBadge
            label="Offline"
            tone="neutral"
            iconName="checkmark-circle"
            accessibilityLabel="Offline mode active, stored locally on device"
          />
        }
      />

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

        <TodaySummary totals={todayTotals} currentDate={currentDate} currency={currency} />
        <MonthSummary totals={monthTotals} currency={currency} />

        <SectionHeader
          title="Recent Transactions"
          meta={`${entries.length} ${entries.length === 1 ? 'entry' : 'entries'}`}
          actionLabel={entries.length > RECENT_PREVIEW_LIMIT ? 'View all' : undefined}
          onActionPress={entries.length > RECENT_PREVIEW_LIMIT ? handleViewAll : undefined}
        />

        {entries.length === 0 ? (
          <EmptyState />
        ) : (
          <View>
            {recentEntries.map((entry) => (
              <TransactionRow
                key={entry.id}
                entry={entry}
                currency={currency}
                referenceDate={currentDate}
                onRequestDelete={requestDelete}
              />
            ))}
          </View>
        )}
      </ScrollView>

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
    scrollView: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
      paddingBottom: spacing.xxl,
    },
  });
}
