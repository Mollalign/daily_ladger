import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from 'react-native';
import {
  radius,
  shadows,
  spacing,
  touchTarget,
  typography,
  useTheme,
  type ThemePalette,
} from '@/src/theme';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  iconName?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  dimmed?: boolean;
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
  dimmed = false,
  tone = 'primary',
  accessibilityLabel,
  accessibilityHint,
}: PrimaryButtonProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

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
        tone === 'primary' && !dimmed ? shadows.button : null,
        isDisabled || dimmed ? styles.disabled : null,
      ]}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled || dimmed }}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}>
      {loading ? (
        <ActivityIndicator color={colors.textOnAccent} size="small" />
      ) : (
        <>
          {iconName ? <Ionicons name={iconName} size={20} color={colors.textOnAccent} /> : null}
          <Text style={styles.label} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
            {label}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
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
      opacity: 0.55,
    },
    label: {
      ...typography.subheading,
      fontSize: 16,
      color: colors.textOnAccent,
    },
  });
}
