import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DEFAULT_CURRENCY, type CurrencyConfig } from '@/src/constants/currency';
import { radius, spacing, typography, useTheme, type ThemePalette } from '@/src/theme';
import type { MonthTotals } from '@/src/types/ledger';
import { formatCurrency } from '@/src/utils/currency';
import { FinancialMetric } from './FinancialMetric';
import { StatusBadge } from './StatusBadge';
import { SummaryCard } from './SummaryCard';

interface MonthSummaryProps {
  totals: MonthTotals;
  currency?: CurrencyConfig;
}

export function MonthSummary({ totals, currency = DEFAULT_CURRENCY }: MonthSummaryProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const isProfit = totals.status === 'PROFIT';
  const statusAccent = isProfit ? colors.profit : colors.loss;
  const statusBg = isProfit ? colors.profitSoft : colors.lossSoft;
  const statusBorder = isProfit ? colors.profitBorder : colors.lossBorder;
  const statusIcon: keyof typeof Ionicons.glyphMap = isProfit ? 'trending-up' : 'trending-down';
  const formattedResult = formatCurrency(totals.displayAmount, currency);
  const signedPrefix = isProfit ? (totals.displayAmount > 0 ? '+' : '') : '-';
  const isMonthEnd = totals.periodLabel === 'MONTH-END SUMMARY';

  return (
    <SummaryCard style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.eyebrow}>{totals.periodLabel}</Text>
        {isMonthEnd ? (
          <StatusBadge label="Final Day" tone="neutral" iconName="calendar-outline" />
        ) : null}
      </View>

      <View style={styles.metricsRow}>
        <FinancialMetric
          label="Income"
          amount={totals.income}
          tone="income"
          iconName="arrow-up"
          currency={currency}
        />
        <FinancialMetric
          label="Expense"
          amount={totals.expense}
          tone="expense"
          iconName="arrow-down"
          currency={currency}
        />
      </View>

      <View
        style={[styles.resultCard, { backgroundColor: statusBg, borderColor: statusBorder }]}
        accessible
        accessibilityLabel={`${totals.periodLabel} ${totals.status}: ${formattedResult}`}>
        <View style={styles.statusGroup}>
          <Ionicons name={statusIcon} size={18} color={statusAccent} />
          <Text style={[styles.statusLabel, { color: statusAccent }]}>{totals.status}</Text>
        </View>

        <Text
          style={[styles.resultAmount, { color: statusAccent }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}>
          {signedPrefix}
          {formattedResult}
        </Text>
      </View>
    </SummaryCard>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    card: {
      padding: spacing.md,
      marginBottom: spacing.md,
      gap: spacing.sm,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
    },
    eyebrow: {
      ...typography.sectionEyebrow,
      color: colors.brand.navy,
    },
    metricsRow: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    resultCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
      borderRadius: radius.md,
      borderWidth: 1,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
    },
    statusGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    statusLabel: {
      ...typography.caption,
      fontWeight: '700',
      letterSpacing: 0.7,
    },
    resultAmount: {
      ...typography.heroAmount,
      flexShrink: 1,
      textAlign: 'right',
    },
  });
}
