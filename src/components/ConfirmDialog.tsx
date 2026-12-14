import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { DEFAULT_CURRENCY, type CurrencyConfig } from '@/src/constants/currency';
import { radius, spacing, typography, useTheme, type ThemePalette } from '@/src/theme';
import type { LedgerEntry } from '@/src/types/ledger';
import { formatAmountNumber, formatCurrency } from '@/src/utils/currency';
import { formatActivityDate } from '@/src/utils/date';
import { PrimaryButton } from './PrimaryButton';
import { SecondaryButton } from './SecondaryButton';

interface ConfirmDialogProps {
  entry: LedgerEntry | null;
  isDeleting: boolean;
  currency?: CurrencyConfig;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({
  entry,
  isDeleting,
  currency = DEFAULT_CURRENCY,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const visible = entry !== null;
  const isIncome = entry?.type === 'INCOME';
  const signedPrefix = isIncome ? '+' : '-';
  const accentColor = isIncome ? colors.income : colors.expense;

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="fade"
      onRequestClose={() => {
        if (!isDeleting) {
          onCancel();
        }
      }}>
      <View style={styles.overlay}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <View style={styles.iconCircle}>
            <Ionicons name="trash-outline" size={22} color={colors.expense} />
          </View>

          <Text style={styles.title} accessibilityRole="header">
            Delete transaction?
          </Text>

          {entry ? (
            <View style={styles.previewBox}>
              <Text style={styles.previewItem} numberOfLines={2}>
                {entry.item}
              </Text>
              <Text style={[styles.previewTotal, { color: accentColor }]}>
                {signedPrefix}
                {formatCurrency(entry.total, currency)}
              </Text>
              <Text style={styles.previewMeta}>
                {entry.qty} × {formatAmountNumber(entry.unit, currency)} ·{' '}
                {formatActivityDate(entry.date)}
              </Text>
            </View>
          ) : null}

          <Text style={styles.warningText}>This action cannot be undone.</Text>

          <View style={styles.actionsRow}>
            <View style={styles.actionSlot}>
              <SecondaryButton
                label="Cancel"
                onPress={onCancel}
                disabled={isDeleting}
                accessibilityLabel="Cancel deletion"
              />
            </View>
            <View style={styles.actionSlot}>
              <PrimaryButton
                label="Delete"
                tone="destructive"
                onPress={onConfirm}
                loading={isDeleting}
                accessibilityLabel="Delete transaction"
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: 'center',
      alignItems: 'center',
      padding: spacing.xl,
    },
    dialog: {
      width: '100%',
      maxWidth: 360,
      backgroundColor: colors.surface,
      borderRadius: radius.xl,
      padding: spacing.xl,
      alignItems: 'center',
      gap: spacing.md,
    },
    iconCircle: {
      width: 48,
      height: 48,
      borderRadius: radius.pill,
      backgroundColor: colors.expenseSoft,
      borderWidth: 1,
      borderColor: colors.expenseBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      ...typography.heading,
      color: colors.textPrimary,
      textAlign: 'center',
    },
    previewBox: {
      width: '100%',
      backgroundColor: colors.surfaceMuted,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
      alignItems: 'center',
      gap: spacing.xs,
    },
    previewItem: {
      ...typography.subheading,
      color: colors.textPrimary,
      textAlign: 'center',
    },
    previewTotal: {
      ...typography.metricAmount,
    },
    previewMeta: {
      ...typography.caption,
      color: colors.textSecondary,
    },
    warningText: {
      ...typography.caption,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    actionsRow: {
      flexDirection: 'row',
      gap: spacing.md,
      width: '100%',
      marginTop: spacing.xs,
    },
    actionSlot: {
      flex: 1,
    },
  });
}
