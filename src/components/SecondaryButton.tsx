import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { radius, spacing, touchTarget, typography, useTheme, type ThemePalette } from '@/src/theme';

interface SecondaryButtonProps {
  label: string;
  onPress: () => void;
  iconName?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  accessibilityLabel?: string;
}

export function SecondaryButton({
  label,
  onPress,
  iconName,
  disabled = false,
  accessibilityLabel,
}: SecondaryButtonProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      disabled={disabled}
      style={[styles.button, disabled ? styles.disabled : null]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}>
      {iconName ? <Ionicons name={iconName} size={18} color={colors.brand.navy} /> : null}
      <Text style={styles.label} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.xs,
      minHeight: touchTarget.minHeight,
      borderRadius: radius.md,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      paddingHorizontal: spacing.lg,
    },
    disabled: {
      opacity: 0.6,
    },
    label: {
      ...typography.subheading,
      color: colors.brand.navy,
    },
  });
}
