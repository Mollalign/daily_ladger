import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, touchTarget, typography } from '@/src/theme';
import type { TransactionType } from '@/src/types/ledger';

interface TransactionTypeSelectorProps {
  value: TransactionType;
  onChange: (type: TransactionType) => void;
  disabled?: boolean;
}

export function TransactionTypeSelector({
  value,
  onChange,
  disabled = false,
}: TransactionTypeSelectorProps) {
  const isIncome = value === 'INCOME';
  const isExpense = value === 'EXPENSE';

  return (
    <View style={styles.container} accessibilityRole="radiogroup">
      <Pressable
        disabled={disabled}
        onPress={() => onChange('INCOME')}
        style={[
          styles.option,
          isIncome && {
            backgroundColor: colors.incomeSoft,
            borderColor: colors.income,
          },
        ]}
        accessibilityRole="radio"
        accessibilityState={{ checked: isIncome, disabled }}
        accessibilityLabel="Income transaction type">
        <Ionicons
          name="arrow-up-circle"
          size={18}
          color={isIncome ? colors.income : colors.textSecondary}
        />
        <Text style={[styles.optionText, isIncome && { color: colors.income, fontWeight: '700' }]}>
          Income / Sale
        </Text>
      </Pressable>

      <Pressable
        disabled={disabled}
        onPress={() => onChange('EXPENSE')}
        style={[
          styles.option,
          isExpense && {
            backgroundColor: colors.expenseSoft,
            borderColor: colors.expense,
          },
        ]}
        accessibilityRole="radio"
        accessibilityState={{ checked: isExpense, disabled }}
        accessibilityLabel="Expense transaction type">
        <Ionicons
          name="arrow-down-circle"
          size={18}
          color={isExpense ? colors.expense : colors.textSecondary}
        />
        <Text
          style={[styles.optionText, isExpense && { color: colors.expense, fontWeight: '700' }]}>
          Expense
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: touchTarget.minHeight,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.sm,
  },
  optionText: {
    ...typography.caption,
    fontSize: 14,
    color: colors.textSecondary,
  },
});
