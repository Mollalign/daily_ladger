import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/src/components/AppHeader';
import { FinancialMetric } from '@/src/components/FinancialMetric';
import { StatusBadge } from '@/src/components/StatusBadge';
import { SummaryCard } from '@/src/components/SummaryCard';
import { useLedgerContext } from '@/src/providers/LedgerProvider';
import { radius, spacing, typography, useTheme, type ThemePalette } from '@/src/theme';
import { formatCurrency } from '@/src/utils/currency';
import { formatMonthYear } from '@/src/utils/date';

export function ReportsScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const { currentDate, entries, monthTotals, todayTotals, currency, isRefreshing, refresh } =
    useLedgerContext();

  const isProfit = monthTotals.status === 'PROFIT';
  const resultColor = isProfit ? colors.profit : colors.loss;
  const resultBg = isProfit ? colors.profitSoft : colors.lossSoft;
  const resultBorder = isProfit ? colors.profitBorder : colors.lossBorder;
  const signedPrefix = isProfit ? (monthTotals.displayAmount > 0 ? '+' : '') : '-';
  const netColor =
    todayTotals.net < 0 ? colors.expense : todayTotals.net > 0 ? colors.income : colors.brand.navy;

  const maxAmount = Math.max(monthTotals.income, monthTotals.expense, 1);
  const incomeRatio = Math.round((monthTotals.income / maxAmount) * 100);
  const expenseRatio = Math.round((monthTotals.expense / maxAmount) * 100);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader title="Monthly Report" subtitle={formatMonthYear(currentDate)} />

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
        <SummaryCard style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.eyebrow}>{monthTotals.periodLabel}</Text>
            <StatusBadge
              label={monthTotals.status}
              tone={isProfit ? 'income' : 'expense'}
              iconName={isProfit ? 'trending-up' : 'trending-down'}
            />
          </View>

          <View
            style={[styles.heroResult, { backgroundColor: resultBg, borderColor: resultBorder }]}>
            <Text style={styles.heroLabel}>Net {monthTotals.status.toLowerCase()}</Text>
            <Text
              style={[styles.heroValue, { color: resultColor }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}>
              {signedPrefix}
              {formatCurrency(monthTotals.displayAmount, currency)}
            </Text>
          </View>

          <View style={styles.metricsRow}>
            <FinancialMetric
              label="Income"
              amount={monthTotals.income}
              tone="income"
              iconName="arrow-up"
              currency={currency}
            />
            <FinancialMetric
              label="Expenses"
              amount={monthTotals.expense}
              tone="expense"
              iconName="arrow-down"
              currency={currency}
            />
          </View>
        </SummaryCard>

        <SummaryCard style={styles.card}>
          <Text style={styles.eyebrow}>INCOME VS EXPENSE</Text>

          <View style={styles.barBlock}>
            <View style={styles.barLabelRow}>
              <Text style={styles.barLabel}>Income</Text>
              <Text
                style={[styles.barAmount, { color: colors.income }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}>
                {formatCurrency(monthTotals.income, currency)}
              </Text>
            </View>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${monthTotals.income > 0 ? Math.max(incomeRatio, 4) : 0}%`,
                    backgroundColor: colors.income,
                  },
                ]}
              />
            </View>
          </View>

          <View style={styles.barBlock}>
            <View style={styles.barLabelRow}>
              <Text style={styles.barLabel}>Expenses</Text>
              <Text
                style={[styles.barAmount, { color: colors.expense }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}>
                {formatCurrency(monthTotals.expense, currency)}
              </Text>
            </View>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${monthTotals.expense > 0 ? Math.max(expenseRatio, 4) : 0}%`,
                    backgroundColor: colors.expense,
                  },
                ]}
              />
            </View>
          </View>
        </SummaryCard>

        <SummaryCard style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.eyebrow}>ACTIVITY SNAPSHOT</Text>
            <Ionicons name="stats-chart-outline" size={16} color={colors.brand.navy} />
          </View>

          <View style={styles.snapshotRow}>
            <Text style={styles.snapshotLabel}>Transactions this month</Text>
            <Text style={styles.snapshotValue}>{entries.length}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.snapshotRow}>
            <Text style={styles.snapshotLabel}>Today&apos;s Net</Text>
            <Text
              style={[styles.snapshotValue, { color: netColor }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}>
              {formatCurrency(todayTotals.net, currency)}
            </Text>
          </View>
        </SummaryCard>
      </ScrollView>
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
      gap: spacing.md,
    },
    card: {
      gap: spacing.md,
    },
    cardHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
    },
    eyebrow: {
      ...typography.sectionEyebrow,
      color: colors.brand.navy,
    },
    heroResult: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
      borderRadius: radius.md,
      borderWidth: 1,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
    },
    heroLabel: {
      ...typography.subheading,
      color: colors.textPrimary,
      textTransform: 'capitalize',
    },
    heroValue: {
      ...typography.display,
      fontSize: 24,
      lineHeight: 30,
      flexShrink: 1,
      textAlign: 'right',
    },
    metricsRow: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    barBlock: {
      gap: spacing.xs,
    },
    barLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
    },
    barLabel: {
      ...typography.caption,
      color: colors.textSecondary,
    },
    barAmount: {
      ...typography.subheading,
      flexShrink: 1,
      textAlign: 'right',
    },
    barTrack: {
      height: 8,
      borderRadius: radius.pill,
      backgroundColor: colors.surfaceMuted,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
    },
    barFill: {
      height: '100%',
      borderRadius: radius.pill,
    },
    snapshotRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
    },
    snapshotLabel: {
      ...typography.body,
      color: colors.textSecondary,
    },
    snapshotValue: {
      ...typography.metricAmount,
      color: colors.textPrimary,
      flexShrink: 1,
      textAlign: 'right',
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
    },
  });
}
