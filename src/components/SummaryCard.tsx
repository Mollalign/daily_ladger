import React, { useMemo } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { radius, shadows, spacing, useTheme, type ThemePalette } from '@/src/theme';

interface SummaryCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function SummaryCard({ children, style }: SummaryCardProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return <View style={[styles.card, style]}>{children}</View>;
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
      ...shadows.card,
    },
  });
}
