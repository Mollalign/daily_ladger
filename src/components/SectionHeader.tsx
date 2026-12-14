import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { spacing, typography, useTheme, type ThemePalette } from '@/src/theme';

interface SectionHeaderProps {
  title: string;
  meta?: string;
  actionLabel?: string;
  onActionPress?: () => void;
}

export function SectionHeader({ title, meta, actionLabel, onActionPress }: SectionHeaderProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {meta ? <Text style={styles.meta}>{meta}</Text> : null}
      </View>

      {actionLabel && onActionPress ? (
        <Pressable
          onPress={onActionPress}
          hitSlop={10}
          style={({ pressed }) => [styles.actionButton, pressed && styles.actionPressed]}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}>
          <Text style={styles.actionText}>{actionLabel}</Text>
          <Ionicons name="chevron-forward" size={14} color={colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
      marginBottom: spacing.sm,
    },
    left: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: spacing.sm,
    },
    title: {
      ...typography.heading,
      color: colors.textPrimary,
    },
    meta: {
      ...typography.caption,
      color: colors.textMuted,
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
      paddingVertical: spacing.xs,
    },
    actionPressed: {
      opacity: 0.7,
    },
    actionText: {
      ...typography.caption,
      fontWeight: '600',
      color: colors.primary,
    },
  });
}
