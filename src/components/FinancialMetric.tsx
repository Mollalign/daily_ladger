import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DEFAULT_CURRENCY, type CurrencyConfig } from '@/src/constants/currency';
import { radius, spacing, typography, useTheme, type ThemePalette } from '@/src/theme';
import { formatCurrency } from '@/src/utils/currency';

type MetricTone = 'income' | 'expense' | 'neutral';

interface FinancialMetricProps {
  label: string;
  amount: number;
  tone: MetricTone;
  iconName: keyof typeof Ionicons.glyphMap;
  currency?: CurrencyConfig;
}

function getToneMap(colors: ThemePalette, tone: MetricTone) {
  if (tone === 'income') {
    return { accent: colors.income, bg: colors.incomeSoft };
  }
  if (tone === 'expense') {
    return { accent: colors.expense, bg: colors.expenseSoft };
  }
  return { accent: colors.brand.navy, bg: colors.brand.blueLight };
}

export function FinancialMetric({
  label,
  amount,
  tone,
  iconName,
  currency = DEFAULT_CURRENCY,
}: FinancialMetricProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const palette = getToneMap(colors, tone);
  const formatted = formatCurrency(amount, currency);

  return (
    <View style={styles.tile} accessible accessibilityLabel={`${label}: ${formatted}`}>
      <View style={styles.labelRow}>
        <View style={[styles.iconCircle, { backgroundColor: palette.bg }]}>
          <Ionicons name={iconName} size={13} color={palette.accent} />
        </View>
        <Text style={styles.label} numberOfLines={1}>
          {label}
        </Text>
      </View>

      <Text
        style={[styles.amount, { color: palette.accent }]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.7}>
        {formatted}
      </Text>
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    tile: {
      flex: 1,
      backgroundColor: colors.surface,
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
      alignItems: 'center',
      justifyContent: 'center',
    },
    label: {
      ...typography.caption,
      fontWeight: '600',
      color: colors.textPrimary,
      flex: 1,
    },
    amount: {
      ...typography.metricAmount,
      marginTop: spacing.xs,
    },
  });
}
