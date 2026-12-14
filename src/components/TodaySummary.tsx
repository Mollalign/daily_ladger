import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DEFAULT_CURRENCY, type CurrencyConfig } from '@/src/constants/currency';
import { radius, spacing, typography, useTheme, type ThemePalette } from '@/src/theme';
import type { TodayTotals } from '@/src/types/ledger';
import { formatCurrency } from '@/src/utils/currency';
import { formatShortMonthDay } from '@/src/utils/date';
import { FinancialMetric } from './FinancialMetric';
import { SummaryCard } from './SummaryCard';

interface TodaySummaryProps {
  totals: TodayTotals;
  currentDate?: Date;
  currency?: CurrencyConfig;
}

export function TodaySummary({
  totals,
  currentDate,
  currency = DEFAULT_CURRENCY,
}: TodaySummaryProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const isNegative = totals.net < 0;
  const isPositive = totals.net > 0;
  const netColor = isNegative ? colors.expense : isPositive ? colors.income : colors.brand.navy;
  const netBg = isNegative
    ? colors.expenseSoft
    : isPositive
      ? colors.incomeSoft
      : colors.brand.blueLight;
  const netBorder = isNegative
    ? colors.expenseBorder
    : isPositive
      ? colors.incomeBorder
      : colors.primaryBorder;
  const netFormatted = formatCurrency(totals.net, currency);

  return (
    <SummaryCard style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.eyebrow}>TODAY</Text>
        <Text style={styles.datePill}>{formatShortMonthDay(currentDate)}</Text>
      </View>

      <View
        style={[styles.netHero, { backgroundColor: netBg, borderColor: netBorder }]}
        accessible
        accessibilityLabel={`Today's Net: ${netFormatted}`}>
        <View style={styles.netLabelGroup}>
          <Ionicons
            name={isNegative ? 'trending-down' : 'wallet-outline'}
            size={18}
            color={netColor}
          />
          <Text style={styles.netLabel}>Today&apos;s Net</Text>
        </View>
        <Text
          style={[styles.netAmount, { color: netColor }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}>
          {netFormatted}
        </Text>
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
    },
    eyebrow: {
      ...typography.sectionEyebrow,
      color: colors.brand.navy,
    },
    datePill: {
      ...typography.micro,
      color: colors.textSecondary,
    },
    netHero: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
      borderRadius: radius.md,
      borderWidth: 1,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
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
  });
}
