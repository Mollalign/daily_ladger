import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/src/theme';
import { formatDashboardDate } from '@/src/utils/date';

interface DashboardHeaderProps {
  currentDate: Date;
}

export function DashboardHeader({ currentDate }: DashboardHeaderProps) {
  const formattedDate = formatDashboardDate(currentDate);

  return (
    <View style={styles.header}>
      <View style={styles.brandGroup}>
        <View style={styles.iconBadge} accessibilityElementsHidden>
          <Ionicons name="book-outline" size={20} color={colors.primary} />
        </View>
        <View style={styles.textGroup}>
          <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>
            Daily Ledger
          </Text>
          <Text style={styles.dateText} numberOfLines={1}>
            {formattedDate}
          </Text>
        </View>
      </View>

      <View
        style={styles.offlineBadge}
        accessible
        accessibilityLabel="Offline mode active, stored locally on device">
        <Ionicons name="checkmark-circle" size={14} color={colors.income} />
        <Text style={styles.offlineText}>Offline</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  brandGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textGroup: {
    flex: 1,
  },
  title: {
    ...typography.heading,
    fontSize: 20,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  dateText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 1,
  },
  offlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.incomeSoft,
    borderWidth: 1,
    borderColor: colors.incomeBorder,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  offlineText: {
    ...typography.micro,
    color: colors.income,
  },
});
