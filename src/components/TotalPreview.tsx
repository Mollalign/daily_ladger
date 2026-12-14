import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DEFAULT_CURRENCY, type CurrencyConfig } from '@/src/constants/currency';
import { radius, spacing, typography, useTheme, type ThemePalette } from '@/src/theme';
import type { TransactionType } from '@/src/types/ledger';
import { formatAmountNumber, formatCurrency } from '@/src/utils/currency';

interface TotalPreviewProps {
  type: TransactionType;
  qty: number;
  rawUnit: string;
  total: number | null;
  itemized: boolean;
  currency?: CurrencyConfig;
}

export function TotalPreview({
  type,
  qty,
  rawUnit,
  total,
  itemized,
  currency = DEFAULT_CURRENCY,
}: TotalPreviewProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const isIncome = type === 'INCOME';
  const accent = isIncome ? colors.income : colors.expense;
  const background = isIncome ? colors.incomeSoft : colors.expenseSoft;
  const border = isIncome ? colors.incomeBorder : colors.expenseBorder;
  const formattedTotal =
    total !== null ? formatCurrency(total, currency) : formatCurrency(0, currency);

  return (
    <View
      style={[styles.card, { backgroundColor: background, borderColor: border }]}
      accessible
      accessibilityLabel={`Total: ${formattedTotal}`}>
      <View style={styles.left}>
        <Text style={styles.label}>Total</Text>
        {itemized && total !== null ? (
          <Text style={styles.formula} numberOfLines={1}>
            {qty} × {formatAmountNumber(Number(rawUnit.trim()), currency)}
          </Text>
        ) : null}
      </View>

      <Text
        style={[styles.value, { color: accent }]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.65}>
        {formattedTotal}
      </Text>
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
      borderRadius: radius.md,
      borderWidth: 1,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
    },
    left: {
      flexShrink: 1,
      gap: 2,
    },
    label: {
      ...typography.subheading,
      color: colors.textPrimary,
    },
    formula: {
      ...typography.caption,
      color: colors.textSecondary,
    },
    value: {
      ...typography.heroAmount,
      flexShrink: 1,
      textAlign: 'right',
    },
  });
}
