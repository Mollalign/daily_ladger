import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing, useTheme, type ThemePalette } from '@/src/theme';
import { PrimaryButton } from './PrimaryButton';

interface AddTransactionBarProps {
  onPress: () => void;
}

export function AddTransactionBar({ onPress }: AddTransactionBarProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.container}>
      <PrimaryButton
        label="Add Transaction"
        iconName="add-circle-outline"
        onPress={onPress}
        accessibilityLabel="Add transaction"
        accessibilityHint="Opens the form to record a new income or expense"
      />
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    container: {
      width: '100%',
      backgroundColor: colors.surface,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
    },
  });
}
