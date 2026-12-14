import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DEFAULT_CURRENCY, type CurrencyConfig } from '@/src/constants/currency';
import { colors, radius, shadows, spacing, typography } from '@/src/theme';
import type { MonthTotals } from '@/src/types/ledger';
import { formatCurrency } from '@/src/utils/currency';
import { SummaryCard } from './SummaryCard';

interface MonthSummaryProps {
  totals: MonthTotals;
  currency?: CurrencyConfig;
}

export function MonthSummary({ totals, currency = DEFAULT_CURRENCY }: MonthSummaryProps) {
  const isProfit = totals.status === 'PROFIT';
  const statusAccent = isProfit ? colors.profit : colors.loss;
  const statusBg = isProfit ? colors.profitSoft : colors.lossSoft;
  const statusBorder = isProfit ? colors.profitBorder : colors.lossBorder;
  const statusIcon: keyof typeof Ionicons.glyphMap = isProfit ? 'trending-up' : 'trending-down';
  const formattedResult = formatCurrency(totals.displayAmount, currency);
  const isMonthEnd = totals.periodLabel === 'MONTH-END SUMMARY';

  return (
    <View style={styles.sectionCard}>
      <View style={styles.headerRow}>
        <View style={styles.eyebrowRow}>
          <Ionicons name="calendar-outline" size={14} color={colors.primary} />
          <Text style={styles.eyebrow}>{totals.periodLabel}</Text>
        </View>
        {isMonthEnd ? (
          <View style={styles.monthEndTag}>
            <Text style={styles.monthEndTagText}>Final Day</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.metricsRow}>
        <SummaryCard
          label="Income"
          amount={totals.income}
          variant="income"
          iconName="arrow-up"
          currency={currency}
        />
        <SummaryCard
          label="Expense"
          amount={totals.expense}
          variant="expense"
          iconName="arrow-down"
          currency={currency}
        />
      </View>

      <View
        style={[styles.resultCard, { backgroundColor: statusBg, borderColor: statusBorder }]}
        accessible
        accessibilityLabel={`${totals.periodLabel} ${totals.status}: ${formattedResult}`}>
        <View style={[styles.statusBadge, { backgroundColor: statusAccent }]}>
          <Ionicons name={statusIcon} size={14} color={colors.textOnAccent} />
          <Text style={styles.statusBadgeText}>{totals.status}</Text>
        </View>

        <Text
          style={[styles.resultAmount, { color: statusAccent }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}>
          {formattedResult}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.lg,
    gap: spacing.sm,
    ...shadows.card,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flex: 1,
  },
  eyebrow: {
    ...typography.sectionEyebrow,
    color: colors.primary,
  },
  monthEndTag: {
    backgroundColor: colors.warningSoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  monthEndTagText: {
    ...typography.micro,
    color: colors.warning,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    gap: spacing.md,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  statusBadgeText: {
    ...typography.caption,
    color: colors.textOnAccent,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  resultAmount: {
    ...typography.heroAmount,
    fontSize: 22,
    lineHeight: 28,
    flexShrink: 1,
    textAlign: 'right',
  },
});
