import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Modal, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/src/components/AppHeader';
import { FeedbackBanner } from '@/src/components/FeedbackBanner';
import { PrimaryButton } from '@/src/components/PrimaryButton';
import { SecondaryButton } from '@/src/components/SecondaryButton';
import { SegmentedControl, type SegmentedOption } from '@/src/components/SegmentedControl';
import { StatusBadge } from '@/src/components/StatusBadge';
import { SummaryCard } from '@/src/components/SummaryCard';
import { SUPPORTED_CURRENCIES, type CurrencyConfig } from '@/src/constants/currency';
import { useLedgerContext } from '@/src/providers/LedgerProvider';
import {
  radius,
  spacing,
  touchTarget,
  typography,
  useTheme,
  type ThemeMode,
  type ThemePalette,
} from '@/src/theme';

const APPEARANCE_OPTIONS: readonly SegmentedOption<ThemeMode>[] = [
  {
    value: 'light',
    label: 'Light',
    iconName: 'sunny-outline',
    tone: 'neutral',
    accessibilityLabel: 'Light mode',
  },
  {
    value: 'dark',
    label: 'Dark',
    iconName: 'moon-outline',
    tone: 'neutral',
    accessibilityLabel: 'Dark mode',
  },
];

interface InfoRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  colors: ThemePalette;
  styles: ReturnType<typeof createStyles>;
}

function InfoRow({ icon, label, value, colors, styles }: InfoRowProps) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
      <View style={styles.rowLeft}>
        <View style={styles.rowIconBox}>
          <Ionicons name={icon} size={17} color={colors.brand.navy} />
        </View>
        <Text style={styles.rowLabel}>{label}</Text>
      </View>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

interface ActionRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  onPress: () => void;
  colors: ThemePalette;
  styles: ReturnType<typeof createStyles>;
  tone?: 'default' | 'destructive';
  disabled?: boolean;
}

function ActionRow({
  icon,
  title,
  subtitle,
  onPress,
  colors,
  styles,
  tone = 'default',
  disabled = false,
}: ActionRowProps) {
  const isDestructive = tone === 'destructive';
  const iconColor = isDestructive ? colors.expense : colors.brand.navy;
  const iconBg = isDestructive ? colors.expenseSoft : colors.primarySoft;

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      disabled={disabled}
      style={[styles.actionRow, disabled ? styles.disabledRow : null]}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}>
      <View style={styles.actionLeft}>
        <View style={[styles.rowIconBox, { backgroundColor: iconBg }]}>
          <Ionicons name={icon} size={17} color={iconColor} />
        </View>
        <View style={styles.actionTextGroup}>
          <Text style={[styles.rowLabel, isDestructive ? { color: colors.expense } : null]}>
            {title}
          </Text>
          <Text style={styles.rowSubtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );
}

export function SettingsScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const {
    currency,
    themeMode,
    totalEntryCount,
    isClearing,
    changeCurrency,
    changeThemeMode,
    exportLedgerCsv,
    clearAllTransactions,
    feedback,
    dismissFeedback,
  } = useLedgerContext();

  const [isExporting, setIsExporting] = useState(false);
  const [isClearConfirmVisible, setIsClearConfirmVisible] = useState(false);

  const currencyRows: [CurrencyConfig, CurrencyConfig][] = [
    [SUPPORTED_CURRENCIES[0], SUPPORTED_CURRENCIES[1]],
    [SUPPORTED_CURRENCIES[2], SUPPORTED_CURRENCIES[3]],
  ];

  const handleExport = async () => {
    if (isExporting) {
      return;
    }
    setIsExporting(true);
    try {
      const csv = await exportLedgerCsv();
      if (csv) {
        await Share.share({
          title: 'Daily Ledger Export',
          message: csv,
        });
      }
    } finally {
      setIsExporting(false);
    }
  };

  const handleConfirmClear = async () => {
    const cleared = await clearAllTransactions();
    if (cleared) {
      setIsClearConfirmVisible(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader title="Settings" subtitle="Appearance, currency & backup" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {feedback ? <FeedbackBanner feedback={feedback} onDismiss={dismissFeedback} /> : null}

        <SummaryCard style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.heroBrand}>
              <View style={styles.heroIcon}>
                <Ionicons name="book-outline" size={20} color={colors.brand.navy} />
              </View>
              <View>
                <Text style={styles.heroTitle}>Daily Ledger</Text>
                <Text style={styles.heroSubtitle}>Offline Bookkeeping</Text>
              </View>
            </View>
            <StatusBadge label="Local DB" tone="neutral" iconName="shield-checkmark" />
          </View>

          <View style={styles.heroStats}>
            <View style={styles.statPill}>
              <Text style={styles.statLabel}>Saved Records</Text>
              <Text style={styles.statValue}>{totalEntryCount}</Text>
            </View>
            <View style={styles.statPill}>
              <Text style={styles.statLabel}>Active Currency</Text>
              <Text style={styles.statValue}>{currency.code}</Text>
            </View>
          </View>
        </SummaryCard>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>APPEARANCE</Text>
          <SummaryCard style={styles.appearanceCard}>
            <SegmentedControl
              options={APPEARANCE_OPTIONS}
              value={themeMode}
              onChange={(nextMode) => void changeThemeMode(nextMode)}
            />
          </SummaryCard>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>CURRENCY</Text>
          <View style={styles.currencyGrid} accessibilityRole="radiogroup">
            {currencyRows.map((pair, rowIndex) => (
              <View key={rowIndex} style={styles.currencyRowPair}>
                {pair.map((option) => {
                  const isSelected = option.code === currency.code;
                  return (
                    <TouchableOpacity
                      key={option.code}
                      activeOpacity={0.75}
                      onPress={() => void changeCurrency(option.code)}
                      style={[styles.currencyCard, isSelected ? styles.currencyCardSelected : null]}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: isSelected }}
                      accessibilityLabel={`${option.name} (${option.code})`}>
                      <View style={styles.currencyCardTop}>
                        <View
                          style={[
                            styles.symbolBadge,
                            isSelected ? styles.symbolBadgeSelected : null,
                          ]}>
                          <Text
                            style={[
                              styles.symbolText,
                              isSelected ? styles.symbolTextSelected : null,
                            ]}>
                            {option.symbol}
                          </Text>
                        </View>
                        <Ionicons
                          name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                          size={20}
                          color={isSelected ? colors.primary : colors.borderStrong}
                        />
                      </View>
                      <Text
                        style={[
                          styles.currencyName,
                          isSelected ? styles.currencyNameSelected : null,
                        ]}
                        numberOfLines={1}>
                        {option.name}
                      </Text>
                      <Text style={styles.currencyCode}>{option.code}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>DATA & BACKUP</Text>
          <SummaryCard style={styles.groupCard}>
            <ActionRow
              icon="share-outline"
              title="Export Ledger (CSV)"
              subtitle={
                totalEntryCount > 0
                  ? `Share ${totalEntryCount} ${totalEntryCount === 1 ? 'record' : 'records'} as CSV`
                  : 'Add transactions first to export'
              }
              onPress={() => void handleExport()}
              colors={colors}
              styles={styles}
              disabled={isExporting}
            />
            <View style={styles.divider} />
            <ActionRow
              icon="trash-outline"
              title="Clear All Records"
              subtitle={
                totalEntryCount > 0
                  ? `Delete all ${totalEntryCount} stored transactions`
                  : 'No stored transactions to delete'
              }
              tone="destructive"
              onPress={() => setIsClearConfirmVisible(true)}
              colors={colors}
              styles={styles}
              disabled={totalEntryCount === 0 || isClearing}
            />
          </SummaryCard>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>ABOUT</Text>
          <SummaryCard style={styles.groupCard}>
            <InfoRow
              icon="server-outline"
              label="Storage"
              value="Offline SQLite"
              colors={colors}
              styles={styles}
            />
            <View style={styles.divider} />
            <InfoRow
              icon="information-circle-outline"
              label="Version"
              value="1.0.0"
              colors={colors}
              styles={styles}
            />
          </SummaryCard>
        </View>
      </ScrollView>

      <Modal
        visible={isClearConfirmVisible}
        transparent
        statusBarTranslucent
        animationType="fade"
        onRequestClose={() => {
          if (!isClearing) {
            setIsClearConfirmVisible(false);
          }
        }}>
        <View style={styles.modalOverlay}>
          <View style={styles.dialog} accessibilityViewIsModal>
            <View style={styles.dialogIcon}>
              <Ionicons name="warning-outline" size={24} color={colors.expense} />
            </View>
            <Text style={styles.dialogTitle} accessibilityRole="header">
              Clear all records?
            </Text>
            <Text style={styles.dialogMessage}>
              This will permanently delete all {totalEntryCount}{' '}
              {totalEntryCount === 1 ? 'transaction' : 'transactions'} from your device. Your
              currency and theme preferences will be kept.
            </Text>
            <View style={styles.dialogActions}>
              <View style={styles.dialogActionSlot}>
                <SecondaryButton
                  label="Cancel"
                  onPress={() => setIsClearConfirmVisible(false)}
                  disabled={isClearing}
                />
              </View>
              <View style={styles.dialogActionSlot}>
                <PrimaryButton
                  label="Clear All"
                  tone="destructive"
                  onPress={() => void handleConfirmClear()}
                  loading={isClearing}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollView: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
      paddingBottom: spacing.xxl,
      gap: spacing.lg,
    },
    heroCard: {
      gap: spacing.md,
    },
    heroTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
    },
    heroBrand: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      flex: 1,
    },
    heroIcon: {
      width: 44,
      height: 44,
      borderRadius: radius.md,
      backgroundColor: colors.primarySoft,
      borderWidth: 1,
      borderColor: colors.primaryBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroTitle: {
      ...typography.heading,
      color: colors.textPrimary,
    },
    heroSubtitle: {
      ...typography.caption,
      color: colors.textSecondary,
      marginTop: 2,
    },
    heroStats: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    statPill: {
      flex: 1,
      backgroundColor: colors.surfaceMuted,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      gap: 2,
    },
    statLabel: {
      ...typography.micro,
      color: colors.textMuted,
    },
    statValue: {
      ...typography.subheading,
      color: colors.textPrimary,
    },
    section: {
      gap: spacing.sm,
    },
    sectionLabel: {
      ...typography.sectionEyebrow,
      color: colors.textSecondary,
      paddingHorizontal: spacing.xs,
    },
    appearanceCard: {
      padding: spacing.sm,
    },
    currencyGrid: {
      gap: spacing.sm,
    },
    currencyRowPair: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    currencyCard: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
      gap: spacing.xs,
    },
    currencyCardSelected: {
      backgroundColor: colors.primarySoft,
      borderColor: colors.primary,
      borderWidth: 1.5,
    },
    currencyCardTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.xs,
    },
    symbolBadge: {
      minWidth: 40,
      height: 28,
      paddingHorizontal: spacing.sm,
      borderRadius: radius.sm,
      backgroundColor: colors.surfaceMuted,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    symbolBadgeSelected: {
      backgroundColor: colors.surface,
      borderColor: colors.primaryBorder,
    },
    symbolText: {
      ...typography.micro,
      fontWeight: '700',
      color: colors.textSecondary,
    },
    symbolTextSelected: {
      color: colors.primary,
    },
    currencyName: {
      ...typography.caption,
      fontWeight: '600',
      color: colors.textPrimary,
    },
    currencyNameSelected: {
      color: colors.primary,
    },
    currencyCode: {
      ...typography.micro,
      color: colors.textMuted,
    },
    groupCard: {
      paddingVertical: spacing.xs,
      paddingHorizontal: spacing.lg,
    },
    actionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: touchTarget.minHeight + 8,
      paddingVertical: spacing.sm,
      gap: spacing.md,
    },
    disabledRow: {
      opacity: 0.5,
    },
    actionLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      flex: 1,
    },
    actionTextGroup: {
      flex: 1,
      gap: 2,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 52,
      gap: spacing.md,
    },
    rowLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    rowIconBox: {
      width: 34,
      height: 34,
      borderRadius: radius.sm,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    rowLabel: {
      ...typography.body,
      color: colors.textPrimary,
      fontWeight: '500',
    },
    rowSubtitle: {
      ...typography.caption,
      color: colors.textMuted,
    },
    rowValue: {
      ...typography.caption,
      color: colors.textSecondary,
      fontSize: 14,
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
    },
    modalOverlay: {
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
    dialogIcon: {
      width: 48,
      height: 48,
      borderRadius: radius.pill,
      backgroundColor: colors.expenseSoft,
      borderWidth: 1,
      borderColor: colors.expenseBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dialogTitle: {
      ...typography.heading,
      color: colors.textPrimary,
      textAlign: 'center',
    },
    dialogMessage: {
      ...typography.body,
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    dialogActions: {
      flexDirection: 'row',
      gap: spacing.md,
      width: '100%',
      marginTop: spacing.xs,
    },
    dialogActionSlot: {
      flex: 1,
    },
  });
}
