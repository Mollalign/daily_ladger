import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DEFAULT_CURRENCY, type CurrencyConfig } from '@/src/constants/currency';
import { colors, radius, spacing, typography } from '@/src/theme';
import { formatCurrency } from '@/src/utils/currency';

type SummaryVariant = 'income' | 'expense' | 'neutral';

interface SummaryCardProps {
  label: string;
  amount: number;
  variant: SummaryVariant;
  iconName: keyof typeof Ionicons.glyphMap;
  currency?: CurrencyConfig;
}

const VARIANT_CONFIG: Record<
  SummaryVariant,
  { accent: string; background: string; border: string }
> = {
  income: {
    accent: colors.income,
    background: colors.incomeSoft,
    border: colors.incomeBorder,
  },
  expense: {
    accent: colors.expense,
    background: colors.expenseSoft,
    border: colors.expenseBorder,
  },
  neutral: {
    accent: colors.primary,
    background: colors.primarySoft,
    border: colors.primaryBorder,
  },
};

export function SummaryCard({
  label,
  amount,
  variant,
  iconName,
  currency = DEFAULT_CURRENCY,
}: SummaryCardProps) {
  const palette = VARIANT_CONFIG[variant];
  const formatted = formatCurrency(amount, currency);

  return (
    <View style={styles.card} accessible accessibilityLabel={`${label}: ${formatted}`}>
      <View style={styles.labelRow}>
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: palette.background, borderColor: palette.border },
          ]}>
          <Ionicons name={iconName} size={14} color={palette.accent} />
        </View>
        <Text style={styles.label} numberOfLines={1}>
          {label}
        </Text>
      </View>
      <Text
        style={[styles.amount, { color: palette.accent }]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}>
        {formatted}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  iconCircle: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
  },
  amount: {
    ...typography.metricAmount,
    marginTop: 2,
  },
});
