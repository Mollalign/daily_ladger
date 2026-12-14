import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { radius, spacing, touchTarget, typography, useTheme, type ThemePalette } from '@/src/theme';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  iconName?: keyof typeof Ionicons.glyphMap;
  tone?: 'neutral' | 'income' | 'expense';
  accessibilityLabel?: string;
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  compact?: boolean;
}

function getToneColors(colors: ThemePalette, tone: SegmentedOption<string>['tone']) {
  if (tone === 'income') {
    return { text: colors.income, bg: colors.incomeSoft, border: colors.incomeBorder };
  }
  if (tone === 'expense') {
    return { text: colors.expense, bg: colors.expenseSoft, border: colors.expenseBorder };
  }
  return { text: colors.primary, bg: colors.surface, border: colors.borderStrong };
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  disabled = false,
  compact = false,
}: SegmentedControlProps<T>) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.track} accessibilityRole="radiogroup">
      {options.map((option) => {
        const isSelected = option.value === value;
        const tonePalette = getToneColors(colors, option.tone);

        return (
          <TouchableOpacity
            key={option.value}
            activeOpacity={0.8}
            disabled={disabled}
            onPress={() => onChange(option.value)}
            style={[
              styles.segment,
              compact ? styles.segmentCompact : null,
              isSelected
                ? {
                    backgroundColor: tonePalette.bg,
                    borderColor: tonePalette.border,
                  }
                : null,
            ]}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected, disabled }}
            accessibilityLabel={option.accessibilityLabel ?? option.label}>
            {option.iconName ? (
              <Ionicons
                name={option.iconName}
                size={16}
                color={isSelected ? tonePalette.text : colors.textSecondary}
              />
            ) : null}
            <Text
              style={[
                styles.label,
                isSelected ? { color: tonePalette.text, fontWeight: '600' } : null,
              ]}
              numberOfLines={1}>
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    track: {
      flexDirection: 'row',
      backgroundColor: colors.surfaceMuted,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.xs,
      gap: spacing.xs,
    },
    segment: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.xs,
      minHeight: touchTarget.minHeight - 4,
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: 'transparent',
      paddingHorizontal: spacing.sm,
    },
    segmentCompact: {
      minHeight: 40,
    },
    label: {
      ...typography.caption,
      fontSize: 14,
      color: colors.textSecondary,
    },
  });
}
