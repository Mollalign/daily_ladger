import { Ionicons } from '@expo/vector-icons';
import React, { memo, useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { DEFAULT_CURRENCY, type CurrencyConfig } from '@/src/constants/currency';
import { radius, shadows, spacing, typography, useTheme, type ThemePalette } from '@/src/theme';
import type { LedgerEntry } from '@/src/types/ledger';
import { formatCurrency } from '@/src/utils/currency';
import { formatActivityDate } from '@/src/utils/date';

interface TransactionRowProps {
  entry: LedgerEntry;
  onRequestDelete: (entry: LedgerEntry) => void;
  currency?: CurrencyConfig;
  referenceDate?: Date;
}

function TransactionRowComponent({
  entry,
  onRequestDelete,
  currency = DEFAULT_CURRENCY,
  referenceDate,
}: TransactionRowProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const handleRequestDelete = useCallback(() => {
    onRequestDelete(entry);
  }, [entry, onRequestDelete]);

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
      onLongPress={handleRequestDelete}
      delayLongPress={320}
      style={styles.row}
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
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleRequestDelete}
          hitSlop={10}
          style={styles.deleteButton}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${entry.item} transaction`}>
          <Ionicons name="trash-outline" size={15} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>
    </Pressable>
  );
}

export const TransactionRow = memo(TransactionRowComponent);

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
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
      alignItems: 'center',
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
  });
}
