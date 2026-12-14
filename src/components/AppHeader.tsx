import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography, useTheme, type ThemePalette } from '@/src/theme';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  showBrandIcon?: boolean;
  rightSlot?: React.ReactNode;
}

export function AppHeader({ title, subtitle, showBrandIcon = false, rightSlot }: AppHeaderProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.header}>
      <View style={styles.leftGroup}>
        {showBrandIcon ? (
          <View style={styles.brandIcon} accessibilityElementsHidden>
            <Ionicons name="book-outline" size={18} color={colors.brand.navy} />
          </View>
        ) : null}
        <View style={styles.textGroup}>
          <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      {rightSlot ? <View style={styles.rightSlot}>{rightSlot}</View> : null}
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
      backgroundColor: colors.background,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
    },
    leftGroup: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    brandIcon: {
      width: 40,
      height: 40,
      borderRadius: radius.md,
      backgroundColor: colors.brand.blueLight,
      borderWidth: 1,
      borderColor: colors.primaryBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    textGroup: {
      flex: 1,
    },
    title: {
      ...typography.title,
      color: colors.textPrimary,
    },
    subtitle: {
      ...typography.caption,
      color: colors.textSecondary,
      marginTop: 2,
    },
    rightSlot: {
      flexShrink: 0,
    },
  });
}
