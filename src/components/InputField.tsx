import { Ionicons } from '@expo/vector-icons';
import React, { forwardRef, useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { radius, spacing, touchTarget, typography, useTheme, type ThemePalette } from '@/src/theme';

interface InputFieldProps extends TextInputProps {
  label: string;
  helperText?: string;
  error?: string;
  prefix?: string;
}

export const InputField = forwardRef<TextInput, InputFieldProps>(
  ({ label, helperText, error, prefix, style, onFocus, onBlur, ...rest }, ref) => {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const [isFocused, setIsFocused] = useState(false);

    const borderColor = error ? colors.expense : isFocused ? colors.primary : colors.border;
    const labelColor = error ? colors.expense : isFocused ? colors.primary : colors.textPrimary;

    return (
      <View style={styles.container}>
        <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
        {helperText && !error ? <Text style={styles.helperText}>{helperText}</Text> : null}

        <View
          style={[
            styles.inputShell,
            {
              borderColor,
              backgroundColor: colors.surface,
            },
          ]}>
          {prefix ? <Text style={styles.prefix}>{prefix}</Text> : null}
          <TextInput
            ref={ref}
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, style]}
            onFocus={(event) => {
              setIsFocused(true);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              setIsFocused(false);
              onBlur?.(event);
            }}
            {...rest}
          />
        </View>

        {error ? (
          <View style={styles.errorRow} accessibilityLiveRegion="polite">
            <Ionicons name="alert-circle" size={14} color={colors.expense} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}
      </View>
    );
  }
);

InputField.displayName = 'InputField';

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    container: {
      gap: spacing.xs,
    },
    label: {
      ...typography.caption,
      fontWeight: '600',
      color: colors.textPrimary,
    },
    helperText: {
      ...typography.micro,
      color: colors.textSecondary,
      fontWeight: '400',
    },
    inputShell: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: touchTarget.minHeight,
      borderRadius: radius.md,
      borderWidth: 1.5,
      paddingHorizontal: spacing.md,
      gap: spacing.sm,
    },
    prefix: {
      ...typography.subheading,
      color: colors.textSecondary,
    },
    input: {
      ...typography.body,
      color: colors.textPrimary,
      flex: 1,
      paddingVertical: spacing.sm,
    },
    errorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      marginTop: 2,
    },
    errorText: {
      ...typography.caption,
      color: colors.expense,
      flex: 1,
    },
  });
}
