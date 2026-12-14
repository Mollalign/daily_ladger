import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/src/theme';

export type StatusBadgeTone = 'income' | 'expense' | 'neutral' | 'warning';

interface StatusBadgeProps {
  label: string;
  tone?: StatusBadgeTone;
  iconName?: keyof typeof Ionicons.glyphMap;
  accessibilityLabel?: string;
}

const TONE_PALETTE: Record<StatusBadgeTone, { text: string; bg: string; border: string }> = {
  income: {
    text: colors.income,
    bg: colors.incomeSoft,
    border: colors.incomeBorder,
  },
  expense: {
    text: colors.expense,
    bg: colors.expenseSoft,
    border: colors.expenseBorder,
  },
  neutral: {
    text: colors.primary,
    bg: colors.primarySoft,
    border: colors.primaryBorder,
  },
  warning: {
    text: colors.warning,
    bg: colors.warningSoft,
    border: colors.warningSoft,
  },
};

export function StatusBadge({
  label,
  tone = 'neutral',
  iconName,
  accessibilityLabel,
}: StatusBadgeProps) {
  const palette = TONE_PALETTE[tone];

  return (
    <View
      style={[styles.badge, { backgroundColor: palette.bg, borderColor: palette.border }]}
      accessible={Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}>
      {iconName ? <Ionicons name={iconName} size={13} color={palette.text} /> : null}
      <Text style={[styles.label, { color: palette.text }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  label: {
    ...typography.micro,
  },
});
