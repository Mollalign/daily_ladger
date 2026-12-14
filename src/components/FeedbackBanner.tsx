import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { radius, spacing, typography, useTheme } from '@/src/theme';
import type { FeedbackMessage } from '@/src/types/ledger';

interface FeedbackBannerProps {
  feedback: FeedbackMessage;
  onDismiss: () => void;
}

export function FeedbackBanner({ feedback, onDismiss }: FeedbackBannerProps) {
  const { colors } = useTheme();
  const isSuccess = feedback.kind === 'success';
  const accent = isSuccess ? colors.income : colors.expense;
  const background = isSuccess ? colors.incomeSoft : colors.expenseSoft;
  const border = isSuccess ? colors.incomeBorder : colors.expenseBorder;
  const iconName: keyof typeof Ionicons.glyphMap = isSuccess ? 'checkmark-circle' : 'alert-circle';
  const textColor = isSuccess ? colors.textPrimary : colors.expense;

  return (
    <View
      style={[styles.banner, { backgroundColor: background, borderColor: border }]}
      accessible
      accessibilityRole="alert"
      accessibilityLiveRegion="polite">
      <Ionicons name={iconName} size={18} color={accent} />
      <Text style={[styles.message, { color: textColor }]}>{feedback.message}</Text>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onDismiss}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Dismiss notification">
        <Ionicons name="close" size={16} color={accent} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    marginBottom: spacing.md,
  },
  message: {
    ...typography.caption,
    fontWeight: '600',
    flex: 1,
  },
});
