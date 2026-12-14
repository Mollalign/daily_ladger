import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { CurrencyConfig } from '@/src/constants/currency';
import { radius, shadows, spacing, typography, useTheme, type ThemePalette } from '@/src/theme';
import { formatCurrency } from '@/src/utils/currency';

/**
 * Slide 1 illustration: clean ledger book emblem + two sample entries
 * showing income and expense without clutter.
 */
export function TrackTransactionsIllustration({ currency }: { currency: CurrencyConfig }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View
      style={styles.cardFrame}
      accessible
      accessibilityLabel="Sample daily ledger showing coffee income and milk expense">
      <View style={styles.brandRow}>
        <View style={styles.brandIconBadge}>
          <Ionicons name="book-outline" size={20} color={colors.brand.navy} />
        </View>
        <Text style={styles.cardHeaderLabel}>Daily Entries</Text>
      </View>

      <View style={styles.entryList}>
        <View style={styles.entryRow}>
          <View style={[styles.entryTypeDot, { backgroundColor: colors.incomeSoft }]}>
            <Ionicons name="arrow-up" size={16} color={colors.income} />
          </View>
          <View style={styles.entryMeta}>
            <Text style={styles.entryTitle} numberOfLines={1}>
              Salary
            </Text>
            <Text style={styles.entrySub}>Income</Text>
          </View>
          <Text style={[styles.entryAmount, { color: colors.income }]}>
            +{formatCurrency(10000, currency)}
          </Text>
        </View>

        <View style={styles.rowDivider} />

        <View style={styles.entryRow}>
          <View style={[styles.entryTypeDot, { backgroundColor: colors.expenseSoft }]}>
            <Ionicons name="arrow-down" size={16} color={colors.expense} />
          </View>
          <View style={styles.entryMeta}>
            <Text style={styles.entryTitle} numberOfLines={1}>
              Food purchase
            </Text>
            <Text style={styles.entrySub}>Expense</Text>
          </View>
          <Text style={[styles.entryAmount, { color: colors.expense }]}>
            -{formatCurrency(60, currency)}
          </Text>
        </View>
      </View>
    </View>
  );
}

/**
 * Slide 2 illustration: static example financial summary card matching
 * Daily Ledger's Income / Expense / Net layout.
 */
export function SummaryPreviewIllustration({ currency }: { currency: CurrencyConfig }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View
      style={styles.cardFrame}
      accessible
      accessibilityLabel="Example summary preview showing income, expense, and net amount">
      <View style={styles.previewHeader}>
        <Text style={styles.previewEyebrow}>EXAMPLE SUMMARY</Text>
        <View style={styles.previewPill}>
          <Ionicons name="trending-up" size={13} color={colors.income} />
          <Text style={styles.previewPillText}>Profit</Text>
        </View>
      </View>

      <View style={styles.metricPair}>
        <View style={styles.metricBox}>
          <View style={styles.metricLabelRow}>
            <Ionicons name="arrow-up-circle" size={15} color={colors.income} />
            <Text style={styles.metricLabel}>Income</Text>
          </View>
          <Text style={[styles.metricValue, { color: colors.income }]} numberOfLines={1}>
            {formatCurrency(1250, currency)}
          </Text>
        </View>

        <View style={styles.metricBox}>
          <View style={styles.metricLabelRow}>
            <Ionicons name="arrow-down-circle" size={15} color={colors.expense} />
            <Text style={styles.metricLabel}>Expense</Text>
          </View>
          <Text style={[styles.metricValue, { color: colors.expense }]} numberOfLines={1}>
            {formatCurrency(450, currency)}
          </Text>
        </View>
      </View>

      <View style={styles.netBanner}>
        <View style={styles.metricLabelRow}>
          <Ionicons name="wallet-outline" size={16} color={colors.brand.navy} />
          <Text style={styles.netLabel}>Net</Text>
        </View>
        <Text style={[styles.netValue, { color: colors.income }]}>
          {formatCurrency(800, currency)}
        </Text>
      </View>
    </View>
  );
}

const OFFLINE_BADGES = [
  { icon: 'checkmark-circle', label: 'Offline' },
  { icon: 'checkmark-circle', label: 'Simple' },
  { icon: 'checkmark-circle', label: 'Private local records' },
] as const;

/**
 * Slide 3 illustration: local device badge paired with clear offline promises.
 */
export function OfflineLedgerIllustration() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View
      style={styles.cardFrame}
      accessible
      accessibilityLabel="Offline, simple, private local records stored on your device">
      <View style={styles.deviceHeroRow}>
        <View style={styles.deviceIconCircle}>
          <Ionicons name="phone-portrait-outline" size={28} color={colors.brand.navy} />
        </View>
        <View style={styles.deviceTextGroup}>
          <Text style={styles.deviceTitle}>Stored on your device</Text>
          <Text style={styles.deviceSub}>Ready whenever you open the app</Text>
        </View>
      </View>

      <View style={styles.badgeStack}>
        {OFFLINE_BADGES.map((item) => (
          <View key={item.label} style={styles.featurePill}>
            <Ionicons name={item.icon} size={18} color={colors.income} />
            <Text style={styles.featurePillText}>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    cardFrame: {
      width: '100%',
      maxWidth: 340,
      backgroundColor: colors.surface,
      borderRadius: radius.xl,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
      gap: spacing.md,
      ...shadows.card,
    },
    brandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    brandIconBadge: {
      width: 36,
      height: 36,
      borderRadius: radius.sm,
      backgroundColor: colors.primarySoft,
      borderWidth: 1,
      borderColor: colors.primaryBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardHeaderLabel: {
      ...typography.subheading,
      color: colors.textPrimary,
    },
    entryList: {
      backgroundColor: colors.surfaceMuted,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
    },
    entryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.sm,
      gap: spacing.sm,
    },
    entryTypeDot: {
      width: 32,
      height: 32,
      borderRadius: radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    entryMeta: {
      flex: 1,
      minWidth: 0,
    },
    entryTitle: {
      ...typography.subheading,
      color: colors.textPrimary,
    },
    entrySub: {
      ...typography.caption,
      color: colors.textSecondary,
    },
    entryAmount: {
      ...typography.subheading,
      fontVariant: ['tabular-nums'],
    },
    rowDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
    },
    previewHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    previewEyebrow: {
      ...typography.sectionEyebrow,
      color: colors.brand.navy,
    },
    previewPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      backgroundColor: colors.incomeSoft,
      borderWidth: 1,
      borderColor: colors.incomeBorder,
      paddingHorizontal: spacing.sm,
      paddingVertical: 3,
      borderRadius: radius.pill,
    },
    previewPillText: {
      ...typography.micro,
      color: colors.income,
    },
    metricPair: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    metricBox: {
      flex: 1,
      backgroundColor: colors.surfaceMuted,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
      gap: spacing.xs,
    },
    metricLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    metricLabel: {
      ...typography.caption,
      color: colors.textSecondary,
    },
    metricValue: {
      ...typography.heading,
      fontVariant: ['tabular-nums'],
    },
    netBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.incomeSoft,
      borderWidth: 1,
      borderColor: colors.incomeBorder,
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    netLabel: {
      ...typography.subheading,
      color: colors.textPrimary,
    },
    netValue: {
      ...typography.heading,
      fontVariant: ['tabular-nums'],
    },
    deviceHeroRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    deviceIconCircle: {
      width: 52,
      height: 52,
      borderRadius: radius.lg,
      backgroundColor: colors.primarySoft,
      borderWidth: 1,
      borderColor: colors.primaryBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    deviceTextGroup: {
      flex: 1,
      gap: 2,
    },
    deviceTitle: {
      ...typography.subheading,
      color: colors.textPrimary,
    },
    deviceSub: {
      ...typography.caption,
      color: colors.textSecondary,
    },
    badgeStack: {
      gap: spacing.sm,
    },
    featurePill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      backgroundColor: colors.surfaceMuted,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    featurePillText: {
      ...typography.subheading,
      color: colors.textPrimary,
    },
  });
}
