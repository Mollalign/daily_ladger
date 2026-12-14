import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DEFAULT_CURRENCY, type CurrencyConfig } from '@/src/constants/currency';
import { DEFAULT_QUANTITY } from '@/src/constants/database';
import type { SaveTransactionResult } from '@/src/hooks/useLedger';
import { colors, radius, spacing, touchTarget, typography } from '@/src/theme';
import type { TransactionFormErrors, TransactionType } from '@/src/types/ledger';
import { computeLivePreviewTotal, parseQuantityInput } from '@/src/utils/calculations';
import { formatAmountNumber, formatCurrency } from '@/src/utils/currency';
import { TransactionTypeSelector } from './TransactionTypeSelector';

interface TransactionFormProps {
  visible: boolean;
  isSaving: boolean;
  currency?: CurrencyConfig;
  onClose: () => void;
  onSubmit: (input: {
    type: TransactionType;
    item: string;
    qty: string;
    unit: string;
  }) => Promise<SaveTransactionResult>;
}

export function TransactionForm({
  visible,
  isSaving,
  currency = DEFAULT_CURRENCY,
  onClose,
  onSubmit,
}: TransactionFormProps) {
  const insets = useSafeAreaInsets();

  const [type, setType] = useState<TransactionType>('INCOME');
  const [item, setItem] = useState('');
  const [qty, setQty] = useState('');
  const [unit, setUnit] = useState('');
  const [errors, setErrors] = useState<TransactionFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const qtyInputRef = useRef<TextInput>(null);
  const unitInputRef = useRef<TextInput>(null);

  const resetForm = () => {
    setType('INCOME');
    setItem('');
    setQty('');
    setUnit('');
    setErrors({});
    setSubmitError(null);
  };

  const liveTotal = useMemo(() => computeLivePreviewTotal(qty, unit), [qty, unit]);
  const parsedQty = useMemo(() => parseQuantityInput(qty), [qty]);
  const previewQty = parsedQty.valid ? parsedQty.value : DEFAULT_QUANTITY;
  const isIncome = type === 'INCOME';

  const handleClose = () => {
    if (!isSaving) {
      resetForm();
      onClose();
    }
  };

  const handleSave = async () => {
    if (isSaving) {
      return;
    }

    setSubmitError(null);
    const result = await onSubmit({ type, item, qty, unit });

    if (result.ok) {
      resetForm();
      onClose();
      return;
    }

    if (result.errors) {
      setErrors(result.errors);
    }
    if (result.message) {
      setSubmitError(result.message);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Pressable
          style={styles.dismissArea}
          onPress={handleClose}
          accessibilityRole="button"
          accessibilityLabel="Close add transaction form"
        />

        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
          <View style={styles.sheetHandle} />

          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle} accessibilityRole="header">
              Add Transaction
            </Text>
            <Pressable
              onPress={handleClose}
              disabled={isSaving}
              hitSlop={10}
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel="Cancel">
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}>
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Transaction Type</Text>
              <TransactionTypeSelector value={type} onChange={setType} disabled={isSaving} />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Item / Description *</Text>
              <TextInput
                value={item}
                onChangeText={(value) => {
                  setItem(value);
                  if (errors.item) {
                    setErrors((prev) => ({ ...prev, item: undefined }));
                  }
                }}
                placeholder={
                  isIncome ? 'e.g., Coffee, Consulting' : 'e.g., Milk purchase, Supplies'
                }
                placeholderTextColor={colors.textMuted}
                style={[styles.input, errors.item ? styles.inputError : null]}
                editable={!isSaving}
                returnKeyType="next"
                onSubmitEditing={() => qtyInputRef.current?.focus()}
                accessibilityLabel="Item or description"
              />
              {errors.item ? (
                <Text style={styles.errorText} accessibilityLiveRegion="polite">
                  {errors.item}
                </Text>
              ) : null}
            </View>

            <View style={styles.rowFields}>
              <View style={[styles.fieldGroup, styles.halfField]}>
                <Text style={styles.label}>Quantity</Text>
                <TextInput
                  ref={qtyInputRef}
                  value={qty}
                  onChangeText={(value) => {
                    setQty(value);
                    if (errors.qty) {
                      setErrors((prev) => ({ ...prev, qty: undefined }));
                    }
                  }}
                  placeholder="1"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="number-pad"
                  style={[styles.input, errors.qty ? styles.inputError : null]}
                  editable={!isSaving}
                  returnKeyType="next"
                  onSubmitEditing={() => unitInputRef.current?.focus()}
                  accessibilityLabel="Quantity, defaults to 1 if left empty"
                />
                <Text style={styles.helperText}>Blank = 1</Text>
                {errors.qty ? (
                  <Text style={styles.errorText} accessibilityLiveRegion="polite">
                    {errors.qty}
                  </Text>
                ) : null}
              </View>

              <View style={[styles.fieldGroup, styles.halfField]}>
                <Text style={styles.label}>Amount per unit *</Text>
                <View style={[styles.currencyInputWrapper, errors.unit ? styles.inputError : null]}>
                  <Text style={styles.currencyPrefix}>{currency.symbol}</Text>
                  <TextInput
                    ref={unitInputRef}
                    value={unit}
                    onChangeText={(value) => {
                      setUnit(value);
                      if (errors.unit) {
                        setErrors((prev) => ({ ...prev, unit: undefined }));
                      }
                    }}
                    placeholder="0.00"
                    placeholderTextColor={colors.textMuted}
                    keyboardType="decimal-pad"
                    style={styles.currencyInput}
                    editable={!isSaving}
                    returnKeyType="done"
                    onSubmitEditing={handleSave}
                    accessibilityLabel="Amount per unit"
                  />
                </View>
                {errors.unit ? (
                  <Text style={styles.errorText} accessibilityLiveRegion="polite">
                    {errors.unit}
                  </Text>
                ) : null}
              </View>
            </View>

            <View
              style={[
                styles.totalPreviewCard,
                {
                  backgroundColor: isIncome ? colors.incomeSoft : colors.expenseSoft,
                  borderColor: isIncome ? colors.incomeBorder : colors.expenseBorder,
                },
              ]}
              accessible
              accessibilityLabel={
                liveTotal !== null
                  ? `Calculated total: ${formatCurrency(liveTotal, currency)}`
                  : 'Calculated total: enter amount per unit'
              }>
              <View style={styles.totalPreviewLeft}>
                <Text style={styles.totalPreviewLabel}>Calculated Total</Text>
                <Text style={styles.totalFormulaText} numberOfLines={1}>
                  {liveTotal !== null
                    ? `${previewQty} × ${formatAmountNumber(Number(unit.trim()), currency)}`
                    : 'Quantity × Unit amount'}
                </Text>
              </View>
              <Text
                style={[
                  styles.totalPreviewValue,
                  { color: isIncome ? colors.income : colors.expense },
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.65}>
                {liveTotal !== null ? formatCurrency(liveTotal, currency) : '—'}
              </Text>
            </View>

            {submitError ? (
              <Text style={styles.submitErrorText} accessibilityRole="alert">
                {submitError}
              </Text>
            ) : null}

            <Pressable
              onPress={handleSave}
              disabled={isSaving}
              style={({ pressed }) => [
                styles.saveButton,
                pressed && styles.saveButtonPressed,
                isSaving && styles.saveButtonDisabled,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Save transaction">
              {isSaving ? (
                <ActivityIndicator color={colors.textOnAccent} />
              ) : (
                <>
                  <Ionicons name="checkmark-circle-outline" size={20} color={colors.textOnAccent} />
                  <Text style={styles.saveButtonText}>Save Transaction</Text>
                </>
              )}
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  dismissArea: {
    flex: 1,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    maxHeight: '88%',
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.borderStrong,
    marginBottom: spacing.sm,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sheetTitle: {
    ...typography.heading,
    fontSize: 20,
    color: colors.textPrimary,
  },
  closeButton: {
    padding: spacing.xs,
    borderRadius: radius.pill,
  },
  scrollContent: {
    paddingBottom: spacing.sm,
    gap: spacing.md,
  },
  fieldGroup: {
    gap: spacing.xs,
  },
  rowFields: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  halfField: {
    flex: 1,
  },
  label: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    minHeight: touchTarget.minHeight,
    paddingHorizontal: spacing.md,
  },
  currencyInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    minHeight: touchTarget.minHeight,
    paddingHorizontal: spacing.md,
    gap: spacing.xs,
  },
  currencyPrefix: {
    ...typography.subheading,
    color: colors.textSecondary,
  },
  currencyInput: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
    paddingVertical: spacing.sm,
  },
  inputError: {
    borderColor: colors.expense,
  },
  helperText: {
    ...typography.micro,
    color: colors.textMuted,
  },
  errorText: {
    ...typography.caption,
    color: colors.expense,
  },
  totalPreviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.md,
  },
  totalPreviewLeft: {
    flexShrink: 1,
  },
  totalPreviewLabel: {
    ...typography.subheading,
    color: colors.textPrimary,
  },
  totalFormulaText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  totalPreviewValue: {
    ...typography.heroAmount,
    flexShrink: 1,
    textAlign: 'right',
  },
  submitErrorText: {
    ...typography.caption,
    color: colors.expense,
    textAlign: 'center',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: touchTarget.minHeight + 4,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    marginTop: spacing.xs,
  },
  saveButtonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    ...typography.subheading,
    color: colors.textOnAccent,
    fontSize: 16,
  },
});
