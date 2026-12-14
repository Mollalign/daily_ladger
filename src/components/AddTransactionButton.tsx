import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, touchTarget, typography } from '@/src/theme';

interface AddTransactionButtonProps {
  onPress: () => void;
}

export function AddTransactionButton({ onPress }: AddTransactionButtonProps) {
  return (
    <View style={styles.footer}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        accessibilityRole="button"
        accessibilityLabel="Add transaction"
        accessibilityHint="Opens the form to record a new income or expense">
        <Ionicons name="add-circle-outline" size={22} color={colors.textOnAccent} />
        <Text style={styles.buttonText}>Add Transaction</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: touchTarget.minHeight + 4,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  buttonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  buttonText: {
    ...typography.subheading,
    color: colors.textOnAccent,
    fontSize: 16,
  },
});
