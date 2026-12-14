import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography, useTheme, type ThemePalette } from '@/src/theme';
import { SecondaryButton } from './SecondaryButton';
import { SummaryCard } from './SummaryCard';

interface EmptyStateProps {
  title?: string;
  subtitle?: string;
  actionLabel?: string;
  onActionPress?: () => void;
}

export function EmptyState({
  title = 'No transactions yet',
  subtitle = 'Start tracking your income and expenses today.',
  actionLabel,
  onActionPress,
}: EmptyStateProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <SummaryCard style={styles.card}>
      <View style={styles.iconCircle} accessibilityElementsHidden>
        <Ionicons name="book-outline" size={22} color={colors.brand.navy} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      {actionLabel && onActionPress ? (
        <View style={styles.actionWrapper}>
          <SecondaryButton label={actionLabel} onPress={onActionPress} />
        </View>
      ) : null}
    </SummaryCard>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    card: {
      alignItems: 'center',
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.lg,
    },
    iconCircle: {
      width: 44,
      height: 44,
      borderRadius: radius.lg,
      backgroundColor: colors.primarySoft,
      borderWidth: 1,
      borderColor: colors.primaryBorder,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.sm,
    },
    title: {
      ...typography.heading,
      fontSize: 16,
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
    actionWrapper: {
      marginTop: spacing.md,
    },
  });
}
