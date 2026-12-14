import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DEFAULT_CURRENCY, type CurrencyConfig } from '@/src/constants/currency';
import { colors, radius, spacing, typography } from '@/src/theme';
import type { TransactionType } from '@/src/types/ledger';
import { formatAmountNumber, formatCurrency } from '@/src/utils/currency';

interface TotalPreviewProps {
  type: TransactionType;
  qty: number;
  rawUnit: string;
  total: number | null;
  currency?: CurrencyConfig;
}

export function TotalPreview({
  type,
  qty,
  rawUnit,
  total,
  currency = DEFAULT_CURRENCY,
}: TotalPreviewProps) {
  const isIncome = type === 'INCOME';
  const accent = isIncome ? colors.income : colors.expense;
  const background = isIncome ? colors.incomeSoft : colors.expenseSoft;
  const border = isIncome ? colors.incomeBorder : colors.expenseBorder;
  const formattedTotal = total !== null ? formatCurrency(total, currency) : '—';

  return (
    <View
      style={[styles.card, { backgroundColor: background, borderColor: border }]}
      accessible
      accessibilityLabel={
        total !== null ? `Total: ${formattedTotal}` : 'Total: enter amount per unit'
      }>
      <View style={styles.left}>
        <Text style={styles.eyebrow}>TOTAL</Text>
        <Text style={styles.formula} numberOfLines={1}>
          {total !== null
            ? `${qty} × ${formatAmountNumber(Number(rawUnit.trim()), currency)}`
            : 'Quantity × Amount per unit'}
        </Text>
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

const styles = StyleSheet.create({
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
  eyebrow: {
    ...typography.sectionEyebrow,
    color: colors.textSecondary,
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
