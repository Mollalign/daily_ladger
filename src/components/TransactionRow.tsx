import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DEFAULT_CURRENCY, type CurrencyConfig } from '@/src/constants/currency';
import { colors, radius, shadows, spacing, typography } from '@/src/theme';
import type { LedgerEntry } from '@/src/types/ledger';
import { formatCurrency } from '@/src/utils/currency';
import { formatActivityDate } from '@/src/utils/date';

interface TransactionRowProps {
  entry: LedgerEntry;
  onRequestDelete: (entry: LedgerEntry) => void;
  currency?: CurrencyConfig;
  referenceDate?: Date;
}

export function TransactionRow({
  entry,
  onRequestDelete,
  currency = DEFAULT_CURRENCY,
  referenceDate,
}: TransactionRowProps) {
  const isIncome = entry.type === 'INCOME';
  const accentColor = isIncome ? colors.income : colors.expense;
  const iconBg = isIncome ? colors.incomeSoft : colors.expenseSoft;
  const iconBorder = isIncome ? colors.incomeBorder : colors.expenseBorder;
  const iconName: keyof typeof Ionicons.glyphMap = isIncome ? 'arrow-up' : 'arrow-down';
  const signedPrefix = isIncome ? '+' : '-';
  const formattedUnit = formatCurrency(entry.unit, currency);
  const formattedTotal = formatCurrency(entry.total, currency);
  const formattedDate = formatActivityDate(entry.date, referenceDate);

  return (
    <Pressable
      onLongPress={() => onRequestDelete(entry)}
      delayLongPress={320}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      accessibilityRole="button"
      accessibilityLabel={`${entry.type} transaction: ${entry.item}, ${entry.qty} times ${formattedUnit}, ${signedPrefix}${formattedTotal}, ${formattedDate}`}
      accessibilityHint="Press and hold to delete this transaction">
      <View
        style={[styles.iconCircle, { backgroundColor: iconBg, borderColor: iconBorder }]}
        accessibilityElementsHidden>
        <Ionicons name={iconName} size={17} color={accentColor} />
      </View>

      <View style={styles.centerColumn}>
        <Text style={styles.itemText} numberOfLines={1}>
          {entry.item}
        </Text>
        <Text style={styles.metaText} numberOfLines={1}>
          {entry.qty} × {formattedUnit} · {formattedDate}
        </Text>
      </View>

      <View style={styles.rightColumn}>
        <Text
          style={[styles.totalText, { color: accentColor }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}>
          {signedPrefix}
          {formattedTotal}
        </Text>
        <Pressable
          onPress={() => onRequestDelete(entry)}
          hitSlop={10}
          style={({ pressed }) => [styles.deleteButton, pressed && styles.deleteButtonPressed]}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${entry.item} transaction`}>
          <Ionicons name="trash-outline" size={15} color={colors.textMuted} />
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginBottom: spacing.sm,
    ...shadows.card,
  },
  rowPressed: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.borderStrong,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  centerColumn: {
    flex: 1,
    gap: 2,
  },
  itemText: {
    ...typography.subheading,
    color: colors.textPrimary,
  },
  metaText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  rightColumn: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: spacing.xs,
    flexShrink: 1,
    maxWidth: '46%',
  },
  totalText: {
    ...typography.rowAmount,
    textAlign: 'right',
    flexShrink: 1,
  },
  deleteButton: {
    padding: spacing.xs,
    borderRadius: radius.sm,
  },
  deleteButtonPressed: {
    backgroundColor: colors.expenseSoft,
  },
});
