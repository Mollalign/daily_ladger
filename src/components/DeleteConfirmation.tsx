import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { DEFAULT_CURRENCY, type CurrencyConfig } from '@/src/constants/currency';
import { colors, radius, spacing, touchTarget, typography } from '@/src/theme';
import type { LedgerEntry } from '@/src/types/ledger';
import { formatAmountNumber, formatCurrency } from '@/src/utils/currency';
import { formatEntryDate } from '@/src/utils/date';

interface DeleteConfirmationProps {
  entry: LedgerEntry | null;
  isDeleting: boolean;
  currency?: CurrencyConfig;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmation({
  entry,
  isDeleting,
  currency = DEFAULT_CURRENCY,
  onCancel,
  onConfirm,
}: DeleteConfirmationProps) {
  const visible = entry !== null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (!isDeleting) {
          onCancel();
        }
      }}>
      <View style={styles.overlay}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <View style={styles.iconCircle}>
            <Ionicons name="trash-outline" size={26} color={colors.expense} />
          </View>

          <Text style={styles.title} accessibilityRole="header">
            Delete this record?
          </Text>

          {entry ? (
            <View style={styles.previewBox}>
              <Text style={styles.previewMeta}>
                {formatEntryDate(entry.date)} • {entry.type}
              </Text>
              <Text style={styles.previewItem} numberOfLines={2}>
                {entry.item}
              </Text>
              <Text style={styles.previewAmount}>
                {entry.qty} × {formatAmountNumber(entry.unit, currency)} ={' '}
                {formatCurrency(entry.total, currency)}
              </Text>
            </View>
          ) : null}

          <Text style={styles.warningText}>
            This action will remove the transaction and recalculate today&apos;s and monthly totals.
          </Text>

          <View style={styles.actionsRow}>
            <Pressable
              onPress={onCancel}
              disabled={isDeleting}
              style={({ pressed }) => [
                styles.button,
                styles.cancelButton,
                pressed && styles.cancelButtonPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Cancel deletion">
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>

            <Pressable
              onPress={onConfirm}
              disabled={isDeleting}
              style={({ pressed }) => [
                styles.button,
                styles.deleteButton,
                pressed && styles.deleteButtonPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Delete transaction">
              {isDeleting ? (
                <ActivityIndicator color={colors.textOnAccent} size="small" />
              ) : (
                <Text style={styles.deleteButtonText}>Delete</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  dialog: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  iconCircle: {
    width: 56,
    height: 56,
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
    gap: 4,
  },
  previewMeta: {
    ...typography.micro,
    color: colors.textSecondary,
  },
  previewItem: {
    ...typography.subheading,
    color: colors.textPrimary,
  },
  previewAmount: {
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
  button: {
    flex: 1,
    minHeight: touchTarget.minHeight,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelButtonPressed: {
    backgroundColor: colors.border,
  },
  cancelButtonText: {
    ...typography.subheading,
    color: colors.textPrimary,
  },
  deleteButton: {
    backgroundColor: colors.expense,
  },
  deleteButtonPressed: {
    opacity: 0.9,
  },
  deleteButtonText: {
    ...typography.subheading,
    color: colors.textOnAccent,
  },
});
