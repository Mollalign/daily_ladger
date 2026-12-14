import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadows, spacing, touchTarget, typography } from '@/src/theme';

interface EmptyStateProps {
  onAddPress?: () => void;
  compact?: boolean;
}

export function EmptyState({ onAddPress, compact = false }: EmptyStateProps) {
  return (
    <View style={[styles.container, compact && styles.containerCompact]}>
      <View style={styles.iconCircle} accessibilityElementsHidden>
        <Ionicons name="receipt-outline" size={24} color={colors.primary} />
      </View>
      <Text style={styles.title}>No transactions yet</Text>
      <Text style={styles.subtitle}>
        Tap + Add Transaction below to record your first income or expense.
      </Text>
      {onAddPress ? (
        <Pressable
          onPress={onAddPress}
          style={({ pressed }) => [styles.ctaButton, pressed && styles.ctaButtonPressed]}
          accessibilityRole="button"
          accessibilityLabel="Add transaction">
          <Ionicons name="add" size={18} color={colors.textOnAccent} />
          <Text style={styles.ctaText}>Add Transaction</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    ...shadows.card,
  },
  containerCompact: {
    paddingVertical: spacing.lg,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.heading,
    fontSize: 17,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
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
    marginTop: spacing.md,
  },
  ctaButtonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  ctaText: {
    ...typography.subheading,
    color: colors.textOnAccent,
  },
});
