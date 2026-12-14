import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/src/theme';
import type { TodayTotals } from '@/src/types/ledger';
import { formatCurrency } from '@/src/utils/currency';
import { SummaryCard } from './SummaryCard';

interface TodaySummaryProps {
  totals: TodayTotals;
}

export function TodaySummary({ totals }: TodaySummaryProps) {
  const isNegative = totals.net < 0;
  const netColor = isNegative ? colors.expense : colors.textPrimary;
  const netBadgeColor = isNegative ? colors.loss : colors.income;
  const netBadgeBg = isNegative ? colors.lossSoft : colors.profitSoft;
  const netBadgeBorder = isNegative ? colors.lossBorder : colors.profitBorder;
  const netFormatted = formatCurrency(totals.net);

  return (
    <View style={styles.sectionCard}>
      <View style={styles.headerRow}>
        <View style={styles.eyebrowRow}>
          <Ionicons name="today-outline" size={15} color={colors.primary} />
          <Text style={styles.eyebrow}>TODAY</Text>
        </View>
      </View>

      <View style={styles.metricsRow}>
        <SummaryCard label="Income" amount={totals.income} variant="income" iconName="arrow-up" />
        <SummaryCard
          label="Expense"
          amount={totals.expense}
          variant="expense"
          iconName="arrow-down"
        />
      </View>

      <View
        style={[styles.netRow, { backgroundColor: netBadgeBg, borderColor: netBadgeBorder }]}
        accessible
        accessibilityLabel={`Today's Net: ${netFormatted}`}>
        <View style={styles.netLabelGroup}>
          <Ionicons
            name={isNegative ? 'trending-down' : 'wallet-outline'}
            size={18}
            color={netBadgeColor}
          />
          <Text style={styles.netLabel}>Today&apos;s Net</Text>
        </View>
        <Text
          style={[styles.netAmount, { color: netColor }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}>
          {netFormatted}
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
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  eyebrow: {
    ...typography.sectionEyebrow,
    color: colors.primary,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  netRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  netLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  netLabel: {
    ...typography.subheading,
    color: colors.textPrimary,
  },
  netAmount: {
    ...typography.heroAmount,
    flexShrink: 1,
    textAlign: 'right',
  },
});
