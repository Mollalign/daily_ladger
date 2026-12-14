import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  LayoutAnimation,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DEFAULT_CURRENCY, type CurrencyConfig } from '@/src/constants/currency';
import { DEFAULT_QUANTITY } from '@/src/constants/database';
import type { SaveTransactionResult } from '@/src/hooks/useLedger';
import { radius, spacing, touchTarget, typography, useTheme, type ThemePalette } from '@/src/theme';
import type { TransactionFormErrors, TransactionType } from '@/src/types/ledger';
import { computeLivePreviewTotal, parseQuantityInput } from '@/src/utils/calculations';
import { InputField } from './InputField';
import { PrimaryButton } from './PrimaryButton';
import { SecondaryButton } from './SecondaryButton';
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
    accessibilityLabel: 'Income',
  },
  {
    value: 'EXPENSE',
    label: 'Expense',
    iconName: 'arrow-down-circle',
    tone: 'expense',
    accessibilityLabel: 'Expense',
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
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [type, setType] = useState<TransactionType>('INCOME');
  const [item, setItem] = useState('');
  const [isItemized, setIsItemized] = useState(false);
  const [simpleAmount, setSimpleAmount] = useState('');
  const [qty, setQty] = useState('1');
  const [unitPrice, setUnitPrice] = useState('');
  const [errors, setErrors] = useState<TransactionFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  const amountInputRef = useRef<TextInput>(null);
  const qtyInputRef = useRef<TextInput>(null);
  const unitInputRef = useRef<TextInput>(null);

  const resetForm = () => {
    setType('INCOME');
    setItem('');
    setIsItemized(false);
    setSimpleAmount('');
    setQty('1');
    setUnitPrice('');
    setErrors({});
    setSubmitError(null);
    setShowDiscardConfirm(false);
  };

  const activeQty = isItemized ? qty : String(DEFAULT_QUANTITY);
  const activeUnit = isItemized ? unitPrice : simpleAmount;

  const liveTotal = useMemo(
    () => computeLivePreviewTotal(activeQty, activeUnit),
    [activeQty, activeUnit]
  );
  const parsedQty = useMemo(() => parseQuantityInput(activeQty), [activeQty]);
  const previewQty = parsedQty.valid ? parsedQty.value : DEFAULT_QUANTITY;
  const isIncome = type === 'INCOME';

  const hasRequiredInputs =
    item.trim().length > 0 &&
    activeUnit.trim().length > 0 &&
    (!isItemized || qty.trim().length === 0 || parsedQty.valid);

  const hasMeaningfulInput =
    item.trim().length > 0 ||
    (isItemized
      ? unitPrice.trim().length > 0 || (qty.trim() !== '' && qty.trim() !== '1')
      : simpleAmount.trim().length > 0);

  const handleToggleItemized = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setErrors({});
    setSubmitError(null);

    if (!isItemized) {
      if (simpleAmount.trim().length > 0) {
        setUnitPrice(simpleAmount);
      }
      if (qty.trim() === '') {
        setQty('1');
      }
      setIsItemized(true);
    } else {
      if (liveTotal !== null) {
        setSimpleAmount(String(liveTotal));
      } else if (unitPrice.trim().length > 0) {
        setSimpleAmount(unitPrice);
      }
      setIsItemized(false);
    }
  };

  const handleRequestClose = () => {
    if (isSaving) {
      return;
    }
    if (hasMeaningfulInput) {
      setShowDiscardConfirm(true);
      return;
    }
    resetForm();
    onClose();
  };

  const handleDiscard = () => {
    resetForm();
    onClose();
  };

  const handleSave = async () => {
    if (isSaving) {
      return;
    }

    setSubmitError(null);
    const result = await onSubmit({
      type,
      item,
      qty: activeQty,
      unit: activeUnit,
    });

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
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      statusBarTranslucent
      onRequestClose={handleRequestClose}>
      <KeyboardAvoidingView style={styles.backdrop} behavior="padding">
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={handleRequestClose}
          accessibilityRole="button"
          accessibilityLabel="Close"
        />

        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
          <View style={styles.sheetHandle} />

          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle} accessibilityRole="header">
              {isIncome ? 'Add Income' : 'Add Expense'}
            </Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleRequestClose}
              disabled={isSaving}
              hitSlop={8}
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel="Close">
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            bounces={false}
            contentContainerStyle={styles.scrollContent}>
            <SegmentedControl
              options={TRANSACTION_TYPE_OPTIONS}
              value={type}
              onChange={(nextType) => {
                setType(nextType);
                setSubmitError(null);
              }}
              disabled={isSaving}
            />

            <InputField
              label={isIncome ? 'What did you earn from?' : 'What did you spend on?'}
              value={item}
              onChangeText={(value) => {
                setItem(value);
                if (errors.item) {
                  setErrors((prev) => ({ ...prev, item: undefined }));
                }
              }}
              placeholder={
                isIncome ? 'Coffee sale, Customer payment' : 'Transport, Electricity, Milk'
              }
              editable={!isSaving}
              returnKeyType="next"
              onSubmitEditing={() => {
                if (isItemized) {
                  qtyInputRef.current?.focus();
                } else {
                  amountInputRef.current?.focus();
                }
              }}
              error={errors.item}
              accessibilityLabel="Description"
            />

            {!isItemized ? (
              <InputField
                ref={amountInputRef}
                label="Amount"
                prefix={currency.symbol}
                value={simpleAmount}
                onChangeText={(value) => {
                  setSimpleAmount(value);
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
                accessibilityLabel="Amount"
              />
            ) : (
              <View style={styles.itemizedGroup}>
                <InputField
                  ref={qtyInputRef}
                  label="Quantity"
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
                  accessibilityLabel="Quantity"
                />

                <InputField
                  ref={unitInputRef}
                  label="Unit price"
                  prefix={currency.symbol}
                  value={unitPrice}
                  onChangeText={(value) => {
                    setUnitPrice(value);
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
                  accessibilityLabel="Unit price"
                />
              </View>
            )}

            <TotalPreview
              type={type}
              qty={previewQty}
              rawUnit={activeUnit}
              total={liveTotal}
              itemized={isItemized}
              currency={currency}
            />

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleToggleItemized}
              disabled={isSaving}
              style={styles.detailsToggle}
              accessibilityRole="button"
              accessibilityState={{ expanded: isItemized }}
              accessibilityLabel={
                isItemized
                  ? 'Less details, hide quantity and unit price'
                  : 'More details, enter quantity and unit price'
              }>
              <Text style={styles.detailsToggleText}>
                {isItemized ? 'Less details' : 'More details'}
              </Text>
              <Ionicons
                name={isItemized ? 'chevron-up' : 'chevron-down'}
                size={16}
                color={colors.primary}
              />
            </TouchableOpacity>

            {submitError ? (
              <Text style={styles.submitErrorText} accessibilityRole="alert">
                {submitError}
              </Text>
            ) : null}

            <PrimaryButton
              label={isIncome ? 'Save Income' : 'Save Expense'}
              onPress={handleSave}
              loading={isSaving}
              dimmed={!hasRequiredInputs}
              accessibilityLabel={isIncome ? 'Save income' : 'Save expense'}
            />
          </ScrollView>

          {showDiscardConfirm ? (
            <View style={styles.discardOverlay} accessibilityViewIsModal>
              <View style={styles.discardCard}>
                <Text style={styles.discardTitle} accessibilityRole="header">
                  Discard transaction?
                </Text>
                <Text style={styles.discardSubtitle}>Your entered details will not be saved.</Text>
                <View style={styles.discardActions}>
                  <View style={styles.discardSlot}>
                    <SecondaryButton
                      label="Continue editing"
                      onPress={() => setShowDiscardConfirm(false)}
                      accessibilityLabel="Continue editing"
                    />
                  </View>
                  <View style={styles.discardSlot}>
                    <PrimaryButton
                      label="Discard"
                      tone="destructive"
                      onPress={handleDiscard}
                      accessibilityLabel="Discard"
                    />
                  </View>
                </View>
              </View>
            </View>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: 'flex-end',
    },
    sheet: {
      width: '100%',
      backgroundColor: colors.surface,
      borderTopLeftRadius: radius.xxl,
      borderTopRightRadius: radius.xxl,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.sm,
      maxHeight: '85%',
      overflow: 'hidden',
    },
    sheetHandle: {
      alignSelf: 'center',
      width: 36,
      height: 4,
      borderRadius: radius.pill,
      backgroundColor: colors.borderStrong,
      marginBottom: spacing.sm,
    },
    sheetHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingBottom: spacing.md,
    },
    sheetTitle: {
      ...typography.heading,
      fontSize: 19,
      color: colors.textPrimary,
    },
    closeButton: {
      width: 40,
      height: 40,
      borderRadius: radius.sm,
      backgroundColor: colors.surfaceMuted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    scrollContent: {
      paddingBottom: spacing.sm,
      gap: spacing.md,
    },
    itemizedGroup: {
      gap: spacing.md,
    },
    detailsToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: touchTarget.minHeight - 8,
      paddingHorizontal: spacing.xs,
    },
    detailsToggleText: {
      ...typography.caption,
      fontSize: 14,
      fontWeight: '600',
      color: colors.primary,
    },
    submitErrorText: {
      ...typography.caption,
      color: colors.expense,
      textAlign: 'center',
    },
    discardOverlay: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: colors.overlay,
      justifyContent: 'center',
      alignItems: 'center',
      padding: spacing.xl,
    },
    discardCard: {
      width: '100%',
      maxWidth: 340,
      backgroundColor: colors.surface,
      borderRadius: radius.xl,
      padding: spacing.xl,
      gap: spacing.md,
    },
    discardTitle: {
      ...typography.heading,
      color: colors.textPrimary,
      textAlign: 'center',
    },
    discardSubtitle: {
      ...typography.body,
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    discardActions: {
      flexDirection: 'row',
      gap: spacing.sm,
      marginTop: spacing.xs,
    },
    discardSlot: {
      flex: 1,
    },
  });
}
