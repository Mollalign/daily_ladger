import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/src/components/AppHeader';
import { FeedbackBanner } from '@/src/components/FeedbackBanner';
import { SummaryCard } from '@/src/components/SummaryCard';
import { SUPPORTED_CURRENCIES } from '@/src/constants/currency';
import { useLedgerContext } from '@/src/providers/LedgerProvider';
import { colors, radius, spacing, touchTarget, typography } from '@/src/theme';

interface SettingRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}

function SettingRow({ icon, label, value }: SettingRowProps) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
      <View style={styles.rowLeft}>
        <View style={styles.rowIconBox}>
          <Ionicons name={icon} size={17} color={colors.primary} />
        </View>
        <Text style={styles.rowLabel}>{label}</Text>
      </View>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export function SettingsScreen() {
  const { currency, changeCurrency, feedback, dismissFeedback } = useLedgerContext();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader title="Settings" subtitle="Preferences & app info" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {feedback ? <FeedbackBanner feedback={feedback} onDismiss={dismissFeedback} /> : null}

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>CURRENCY</Text>
          <SummaryCard style={styles.card}>
            <View accessibilityRole="radiogroup">
              {SUPPORTED_CURRENCIES.map((option, index) => {
                const isSelected = option.code === currency.code;
                const isLast = index === SUPPORTED_CURRENCIES.length - 1;

                return (
                  <React.Fragment key={option.code}>
                    <Pressable
                      onPress={() => void changeCurrency(option.code)}
                      style={({ pressed }) => [
                        styles.currencyRow,
                        pressed && styles.currencyRowPressed,
                      ]}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: isSelected }}
                      accessibilityLabel={`${option.name} (${option.code})`}>
                      <View style={styles.currencyLeft}>
                        <View
                          style={[styles.symbolBadge, isSelected && styles.symbolBadgeSelected]}>
                          <Text
                            style={[styles.symbolText, isSelected && styles.symbolTextSelected]}>
                            {option.symbol}
                          </Text>
                        </View>
                        <View>
                          <Text style={styles.rowLabel}>{option.name}</Text>
                          <Text style={styles.codeLabel}>{option.code}</Text>
                        </View>
                      </View>

                      <Ionicons
                        name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                        size={22}
                        color={isSelected ? colors.primary : colors.borderStrong}
                      />
                    </Pressable>
                    {!isLast ? <View style={styles.divider} /> : null}
                  </React.Fragment>
                );
              })}
            </View>
          </SummaryCard>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>GENERAL</Text>
          <SummaryCard style={styles.card}>
            <SettingRow
              icon="cash-outline"
              label="Active Currency"
              value={`${currency.code} (${currency.symbol})`}
            />
            <View style={styles.divider} />
            <SettingRow icon="contrast-outline" label="Appearance" value="Light (Fixed)" />
          </SummaryCard>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>DATA</Text>
          <SummaryCard style={styles.card}>
            <SettingRow icon="server-outline" label="Database" value="Local / Offline" />
          </SummaryCard>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>ABOUT</Text>
          <SummaryCard style={styles.card}>
            <SettingRow icon="book-outline" label="Daily Ledger" value="Version 1.0" />
          </SummaryCard>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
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
  section: {
    gap: spacing.sm,
  },
  sectionLabel: {
    ...typography.sectionEyebrow,
    color: colors.textSecondary,
    paddingHorizontal: spacing.xs,
  },
  card: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.lg,
  },
  currencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: touchTarget.minHeight + 8,
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
  currencyRowPressed: {
    opacity: 0.75,
  },
  currencyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  symbolBadge: {
    minWidth: 44,
    height: 36,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbolBadgeSelected: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
  },
  symbolText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  symbolTextSelected: {
    color: colors.primary,
  },
  codeLabel: {
    ...typography.micro,
    color: colors.textMuted,
    marginTop: 1,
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
    width: 32,
    height: 32,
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
  rowValue: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
});
