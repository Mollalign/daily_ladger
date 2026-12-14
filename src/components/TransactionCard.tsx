import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DEFAULT_CURRENCY, type CurrencyConfig } from '@/src/constants/currency';
import { colors, radius, shadows, spacing, typography } from '@/src/theme';
import type { LedgerEntry } from '@/src/types/ledger';
import { formatCurrency } from '@/src/utils/currency';
import { formatEntryDateLong } from '@/src/utils/date';

interface TransactionCardProps {
  entry: LedgerEntry;
  onRequestDelete: (entry: LedgerEntry) => void;
  currency?: CurrencyConfig;
}

export function TransactionCard({
  entry,
  onRequestDelete,
  currency = DEFAULT_CURRENCY,
}: TransactionCardProps) {
  const isIncome = entry.type === 'INCOME';
  const accentColor = isIncome ? colors.income : colors.expense;
  const badgeBackground = isIncome ? colors.incomeSoft : colors.expenseSoft;
  const badgeBorder = isIncome ? colors.incomeBorder : colors.expenseBorder;
  const typeIcon: keyof typeof Ionicons.glyphMap = isIncome ? 'arrow-up' : 'arrow-down';
  const formattedDate = formatEntryDateLong(entry.date);
  const formattedUnit = formatCurrency(entry.unit, currency);
  const formattedTotal = formatCurrency(entry.total, currency);

  return (
    <Pressable
      onLongPress={() => onRequestDelete(entry)}
      delayLongPress={320}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      accessibilityRole="button"
      accessibilityLabel={`${entry.type} transaction: ${entry.item}, ${entry.qty} times ${formattedUnit}, total ${formattedTotal}, on ${formattedDate}`}
      accessibilityHint="Press and hold to delete this transaction">
      <View style={styles.topRow}>
        <View
          style={[
            styles.typeBadge,
            { backgroundColor: badgeBackground, borderColor: badgeBorder },
          ]}>
          <Ionicons name={typeIcon} size={12} color={accentColor} />
          <Text style={[styles.typeBadgeText, { color: accentColor }]}>{entry.type}</Text>
        </View>

        <Pressable
          onPress={() => onRequestDelete(entry)}
          hitSlop={10}
          style={({ pressed }) => [
            styles.deleteIconButton,
            pressed && styles.deleteIconButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${entry.item} transaction`}>
          <Ionicons name="trash-outline" size={16} color={colors.textMuted} />
        </Pressable>
      </View>

      <View style={styles.mainRow}>
        <View style={styles.itemColumn}>
          <Text style={styles.itemText} numberOfLines={2}>
            {entry.item}
          </Text>
          <Text style={styles.breakdownText}>
            {entry.qty} × {formattedUnit}
          </Text>
        </View>

        <Text
          style={[styles.totalText, { color: accentColor }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}>
          {formattedTotal}
        </Text>
      </View>

      <Text style={styles.dateText}>{formattedDate}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
    gap: spacing.xs,
    ...shadows.card,
  },
  cardPressed: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.borderStrong,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  typeBadgeText: {
    ...typography.micro,
  },
  deleteIconButton: {
    padding: spacing.xs,
    borderRadius: radius.sm,
  },
  deleteIconButtonPressed: {
    backgroundColor: colors.expenseSoft,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginTop: 2,
  },
  itemColumn: {
    flex: 1,
    gap: 2,
  },
  itemText: {
    ...typography.subheading,
    color: colors.textPrimary,
  },
  breakdownText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  totalText: {
    ...typography.rowAmount,
    fontSize: 17,
    flexShrink: 1,
    maxWidth: '48%',
    textAlign: 'right',
  },
  dateText: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
});
