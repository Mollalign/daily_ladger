import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '@/src/components/ScreenHeader';
import { useLedgerContext } from '@/src/providers/LedgerProvider';
import { colors, radius, shadows, spacing, typography } from '@/src/theme';
import { formatCurrency } from '@/src/utils/currency';

export function ReportsScreen() {
  const { entries, monthTotals, todayTotals, currency, isRefreshing, refresh } = useLedgerContext();

  const isProfit = monthTotals.status === 'PROFIT';
  const resultColor = isProfit ? colors.profit : colors.loss;
  const resultBg = isProfit ? colors.profitSoft : colors.lossSoft;
  const resultBorder = isProfit ? colors.profitBorder : colors.lossBorder;
  const netColor = todayTotals.net >= 0 ? colors.income : colors.expense;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader title="Reports" subtitle="Current month financial overview" />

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
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="calendar-outline" size={16} color={colors.primary} />
            <Text style={styles.eyebrow}>{monthTotals.periodLabel}</Text>
          </View>

          <View style={styles.metricRow}>
            <View style={styles.metricLabelGroup}>
              <View style={[styles.dot, { backgroundColor: colors.income }]} />
              <Text style={styles.metricLabel}>Income</Text>
            </View>
            <Text
              style={[styles.metricValue, { color: colors.income }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}>
              {formatCurrency(monthTotals.income, currency)}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.metricRow}>
            <View style={styles.metricLabelGroup}>
              <View style={[styles.dot, { backgroundColor: colors.expense }]} />
              <Text style={styles.metricLabel}>Expenses</Text>
            </View>
            <Text
              style={[styles.metricValue, { color: colors.expense }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}>
              {formatCurrency(monthTotals.expense, currency)}
            </Text>
          </View>

          <View
            style={[styles.resultBanner, { backgroundColor: resultBg, borderColor: resultBorder }]}>
            <View style={styles.resultLabelGroup}>
              <Ionicons
                name={isProfit ? 'trending-up' : 'trending-down'}
                size={18}
                color={resultColor}
              />
              <Text style={[styles.resultTitle, { color: resultColor }]}>{monthTotals.status}</Text>
            </View>
            <Text
              style={[styles.resultValue, { color: resultColor }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}>
              {formatCurrency(monthTotals.displayAmount, currency)}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="stats-chart-outline" size={16} color={colors.primary} />
            <Text style={styles.eyebrow}>ACTIVITY SNAPSHOT</Text>
          </View>

          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Transactions This Month</Text>
            <Text style={styles.metricValue}>{entries.length}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Today&apos;s Net</Text>
            <Text
              style={[styles.metricValue, { color: netColor }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}>
              {formatCurrency(todayTotals.net, currency)}
            </Text>
          </View>
        </View>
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
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadows.card,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  eyebrow: {
    ...typography.sectionEyebrow,
    color: colors.primary,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  metricLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
  },
  metricLabel: {
    ...typography.body,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  metricValue: {
    ...typography.metricAmount,
    color: colors.textPrimary,
    flexShrink: 1,
    textAlign: 'right',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  resultBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginTop: spacing.xs,
  },
  resultLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  resultTitle: {
    ...typography.subheading,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  resultValue: {
    ...typography.heroAmount,
    fontSize: 22,
    lineHeight: 28,
    flexShrink: 1,
    textAlign: 'right',
  },
});
