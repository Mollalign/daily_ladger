import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/src/theme';
import { PrimaryButton } from './PrimaryButton';

interface AddTransactionBarProps {
  onPress: () => void;
}

export function AddTransactionBar({ onPress }: AddTransactionBarProps) {
  return (
    <View style={styles.container}>
      <PrimaryButton
        label="Add Transaction"
        iconName="add"
        onPress={onPress}
        accessibilityLabel="Add transaction"
        accessibilityHint="Opens the form to record a new income or expense"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
});
