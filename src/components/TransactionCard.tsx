import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/src/theme';
import type { LedgerEntry } from '@/src/types/ledger';
import { formatAmountNumber, formatCurrency } from '@/src/utils/currency';
import { formatEntryDate } from '@/src/utils/date';

interface TransactionCardProps {
  entry: LedgerEntry;
  onRequestDelete: (entry: LedgerEntry) => void;
}

export function TransactionCard({ entry, onRequestDelete }: TransactionCardProps) {
  const isIncome = entry.type === 'INCOME';
  const accentColor = isIncome ? colors.income : colors.expense;
  const badgeBackground = isIncome ? colors.incomeSoft : colors.expenseSoft;
  const badgeBorder = isIncome ? colors.incomeBorder : colors.expenseBorder;
  const typeIcon: keyof typeof Ionicons.glyphMap = isIncome ? 'arrow-up' : 'arrow-down';
  const formattedDate = formatEntryDate(entry.date);
  const formattedUnit = formatAmountNumber(entry.unit);
  const formattedTotal = formatCurrency(entry.total);

  return (
    <Pressable
      onLongPress={() => onRequestDelete(entry)}
      delayLongPress={320}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      accessibilityRole="button"
      accessibilityLabel={`${entry.type} transaction: ${entry.item}, ${entry.qty} times ${formattedUnit}, total ${formattedTotal}, on ${formattedDate}`}
      accessibilityHint="Press and hold to delete this transaction">
      <View style={styles.topRow}>
        <View style={styles.metaGroup}>
          <Text style={styles.dateText}>{formattedDate}</Text>
          <View
            style={[
              styles.typeBadge,
              { backgroundColor: badgeBackground, borderColor: badgeBorder },
            ]}>
            <Ionicons name={typeIcon} size={12} color={accentColor} />
            <Text style={[styles.typeBadgeText, { color: accentColor }]}>{entry.type}</Text>
          </View>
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
        <Text style={styles.itemText} numberOfLines={2}>
          {entry.item}
        </Text>
        <Text style={[styles.totalText, { color: accentColor }]}>
          {isIncome ? '+' : '-'}
          {formattedTotal}
        </Text>
      </View>

      <Text style={styles.breakdownText}>
        {entry.qty} × {formattedUnit} = {formattedTotal}
      </Text>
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
  metaGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
    flex: 1,
  },
  dateText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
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
  itemText: {
    ...typography.subheading,
    color: colors.textPrimary,
    flex: 1,
  },
  totalText: {
    ...typography.rowAmount,
    textAlign: 'right',
  },
  breakdownText: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
});
