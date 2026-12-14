import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useRef, useState } from 'react';
import {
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
import { colors, radius, spacing, typography } from '@/src/theme';
import type { TransactionFormErrors, TransactionType } from '@/src/types/ledger';
import { computeLivePreviewTotal, parseQuantityInput } from '@/src/utils/calculations';
import { InputField } from './InputField';
import { PrimaryButton } from './PrimaryButton';
import { SegmentedControl, type SegmentedOption } from './SegmentedControl';
import { TotalPreview } from './TotalPreview';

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

const TRANSACTION_TYPE_OPTIONS: readonly SegmentedOption<TransactionType>[] = [
  {
    value: 'INCOME',
    label: 'Income',
    iconName: 'arrow-up-circle',
    tone: 'income',
    accessibilityLabel: 'Income transaction type',
  },
  {
    value: 'EXPENSE',
    label: 'Expense',
    iconName: 'arrow-down-circle',
    tone: 'expense',
    accessibilityLabel: 'Expense transaction type',
  },
];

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
              style={({ pressed }) => [styles.closeButton, pressed && styles.closeButtonPressed]}
              accessibilityRole="button"
              accessibilityLabel="Cancel">
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}>
            <View style={styles.fieldBlock}>
              <Text style={styles.sectionLabel}>Transaction type</Text>
              <SegmentedControl
                options={TRANSACTION_TYPE_OPTIONS}
                value={type}
                onChange={setType}
                disabled={isSaving}
              />
            </View>

            <InputField
              label="Description *"
              helperText="What is this transaction for?"
              value={item}
              onChangeText={(value) => {
                setItem(value);
                if (errors.item) {
                  setErrors((prev) => ({ ...prev, item: undefined }));
                }
              }}
              placeholder={isIncome ? 'e.g., Coffee, Consulting' : 'e.g., Milk, Supplies'}
              editable={!isSaving}
              returnKeyType="next"
              onSubmitEditing={() => qtyInputRef.current?.focus()}
              error={errors.item}
              accessibilityLabel="Item or description"
            />

            <View style={styles.rowFields}>
              <View style={styles.halfField}>
                <InputField
                  ref={qtyInputRef}
                  label="Quantity"
                  helperText="Leave blank for 1"
                  value={qty}
                  onChangeText={(value) => {
                    setQty(value);
                    if (errors.qty) {
                      setErrors((prev) => ({ ...prev, qty: undefined }));
                    }
                  }}
                  placeholder="1"
                  keyboardType="number-pad"
                  editable={!isSaving}
                  returnKeyType="next"
                  onSubmitEditing={() => unitInputRef.current?.focus()}
                  error={errors.qty}
                  accessibilityLabel="Quantity, defaults to 1 if left empty"
                />
              </View>

              <View style={styles.halfField}>
                <InputField
                  ref={unitInputRef}
                  label="Amount per unit *"
                  helperText="Price per item"
                  prefix={currency.symbol}
                  value={unit}
                  onChangeText={(value) => {
                    setUnit(value);
                    if (errors.unit) {
                      setErrors((prev) => ({ ...prev, unit: undefined }));
                    }
                  }}
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  editable={!isSaving}
                  returnKeyType="done"
                  onSubmitEditing={handleSave}
                  error={errors.unit}
                  accessibilityLabel="Amount per unit"
                />
              </View>
            </View>

            <TotalPreview
              type={type}
              qty={previewQty}
              rawUnit={unit}
              total={liveTotal}
              currency={currency}
            />

            {submitError ? (
              <Text style={styles.submitErrorText} accessibilityRole="alert">
                {submitError}
              </Text>
            ) : null}

            <View style={styles.saveWrapper}>
              <PrimaryButton
                label="Save Transaction"
                iconName="checkmark-circle-outline"
                onPress={handleSave}
                loading={isSaving}
                accessibilityLabel="Save transaction"
              />
            </View>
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
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    maxHeight: '90%',
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.borderStrong,
    marginBottom: spacing.md,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  sheetTitle: {
    ...typography.title,
    fontSize: 20,
    color: colors.textPrimary,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonPressed: {
    backgroundColor: colors.border,
  },
  scrollContent: {
    paddingBottom: spacing.sm,
    gap: spacing.lg,
  },
  fieldBlock: {
    gap: spacing.xs,
  },
  sectionLabel: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  rowFields: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  halfField: {
    flex: 1,
  },
  submitErrorText: {
    ...typography.caption,
    color: colors.expense,
    textAlign: 'center',
  },
  saveWrapper: {
    marginTop: spacing.xs,
  },
});
