import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { colors, radius, shadows, spacing, touchTarget, typography } from '@/src/theme';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  iconName?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  tone?: 'primary' | 'destructive';
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export function PrimaryButton({
  label,
  onPress,
  iconName,
  loading = false,
  disabled = false,
  tone = 'primary',
  accessibilityLabel,
  accessibilityHint,
}: PrimaryButtonProps) {
  const isDisabled = disabled || loading;
  const bg = tone === 'destructive' ? colors.expense : colors.primary;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={isDisabled}
      style={[
        styles.button,
        { backgroundColor: bg },
        tone === 'primary' ? shadows.button : null,
        isDisabled ? styles.disabled : null,
      ]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}>
      {loading ? (
        <ActivityIndicator color={colors.textOnAccent} size="small" />
      ) : (
        <>
          {iconName ? <Ionicons name={iconName} size={20} color={colors.textOnAccent} /> : null}
          <Text style={styles.label}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: touchTarget.minHeight + 2,
    borderRadius: radius.md,
    paddingHorizontal: spacing.xl,
  },
  disabled: {
    opacity: 0.65,
  },
  label: {
    ...typography.subheading,
    fontSize: 16,
    color: colors.textOnAccent,
  },
});
