import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, touchTarget, typography } from '@/src/theme';

interface EmptyStateProps {
  onAddPress: () => void;
}

export function EmptyState({ onAddPress }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconCircle} accessibilityElementsHidden>
        <Ionicons name="receipt-outline" size={32} color={colors.primary} />
      </View>
      <Text style={styles.title}>No transactions yet</Text>
      <Text style={styles.subtitle}>Start tracking your income and expenses today.</Text>
      <Pressable
        onPress={onAddPress}
        style={({ pressed }) => [styles.ctaButton, pressed && styles.ctaButtonPressed]}
        accessibilityRole="button"
        accessibilityLabel="Add transaction">
        <Ionicons name="add" size={18} color={colors.textOnAccent} />
        <Text style={styles.ctaText}>Add Transaction</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.heading,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: touchTarget.minHeight,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  ctaButtonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  ctaText: {
    ...typography.subheading,
    color: colors.textOnAccent,
  },
});
