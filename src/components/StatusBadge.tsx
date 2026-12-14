import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography, useTheme, type ThemePalette } from '@/src/theme';

export type StatusBadgeTone = 'income' | 'expense' | 'neutral' | 'warning';

interface StatusBadgeProps {
  label: string;
  tone?: StatusBadgeTone;
  iconName?: keyof typeof Ionicons.glyphMap;
  accessibilityLabel?: string;
}

function getTonePalette(colors: ThemePalette, tone: StatusBadgeTone) {
  switch (tone) {
    case 'income':
      return { text: colors.income, bg: colors.incomeSoft, border: colors.incomeBorder };
    case 'expense':
      return { text: colors.expense, bg: colors.expenseSoft, border: colors.expenseBorder };
    case 'warning':
      return { text: colors.warning, bg: colors.warningSoft, border: colors.warningSoft };
    default:
      return {
        text: colors.brand.navy,
        bg: colors.brand.blueLight,
        border: colors.primaryBorder,
      };
  }
}

export function StatusBadge({
  label,
  tone = 'neutral',
  iconName,
  accessibilityLabel,
}: StatusBadgeProps) {
  const { colors } = useTheme();
  const palette = getTonePalette(colors, tone);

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
