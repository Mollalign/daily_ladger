import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { radius, spacing, touchTarget, typography, useTheme, type ThemePalette } from '@/src/theme';

interface ErrorStateViewProps {
  message: string;
  onRetry: () => void;
}

export function ErrorStateView({ message, onRetry }: ErrorStateViewProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Ionicons name="alert-circle-outline" size={34} color={colors.expense} />
      </View>
      <Text style={styles.title}>Unable to start Daily Ledger</Text>
      <Text style={styles.message}>{message}</Text>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onRetry}
        style={styles.retryButton}
        accessibilityRole="button"
        accessibilityLabel="Retry starting Daily Ledger">
        <Ionicons name="refresh" size={18} color={colors.textOnAccent} />
        <Text style={styles.retryText}>Retry</Text>
      </TouchableOpacity>
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.xxl,
    },
    iconCircle: {
      width: 68,
      height: 68,
      borderRadius: radius.pill,
      backgroundColor: colors.expenseSoft,
      borderWidth: 1,
      borderColor: colors.expenseBorder,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.lg,
    },
    title: {
      ...typography.heading,
      color: colors.textPrimary,
      textAlign: 'center',
    },
    message: {
      ...typography.body,
      color: colors.textSecondary,
      textAlign: 'center',
      marginTop: spacing.sm,
      marginBottom: spacing.xl,
    },
    retryButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      minHeight: touchTarget.minHeight,
      paddingHorizontal: spacing.xl,
      borderRadius: radius.md,
      backgroundColor: colors.primary,
    },
    retryText: {
      ...typography.subheading,
      color: colors.textOnAccent,
    },
  });
}
