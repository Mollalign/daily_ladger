import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/tabs';
import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  radius,
  shadows,
  spacing,
  touchTarget,
  typography,
  useTheme,
  type ThemePalette,
} from '@/src/theme';

interface TabMeta {
  active: keyof typeof Ionicons.glyphMap;
  inactive: keyof typeof Ionicons.glyphMap;
  label: string;
}

const TAB_META: Record<string, TabMeta | undefined> = {
  index: { active: 'home', inactive: 'home-outline', label: 'Home' },
  transactions: {
    active: 'swap-horizontal',
    inactive: 'swap-horizontal-outline',
    label: 'Transactions',
  },
  reports: { active: 'bar-chart', inactive: 'bar-chart-outline', label: 'Reports' },
  settings: { active: 'settings', inactive: 'settings-outline', label: 'Settings' },
};

export function BottomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const bottomInset = Math.max(insets.bottom, spacing.sm);

  return (
    <View style={[styles.container, { paddingBottom: bottomInset }]} accessibilityRole="tablist">
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const { options } = descriptors[route.key];
        const meta = TAB_META[route.name] ?? {
          active: 'ellipse',
          inactive: 'ellipse-outline',
          label: options.title ?? route.name,
        };
        const label =
          typeof options.tabBarLabel === 'string'
            ? options.tabBarLabel
            : (options.title ?? meta.label);
        const tintColor = isFocused ? colors.primary : colors.textSecondary;

        const handlePress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const handleLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        return (
          <TouchableOpacity
            key={route.key}
            activeOpacity={0.7}
            onPress={handlePress}
            onLongPress={handleLongPress}
            style={styles.tabItem}
            accessibilityRole="tab"
            accessibilityState={{ selected: isFocused }}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? `${label} tab`}>
            <View
              style={[
                styles.iconPill,
                isFocused ? { backgroundColor: colors.brand.blueLight } : null,
              ]}>
              <Ionicons
                name={isFocused ? meta.active : meta.inactive}
                size={21}
                color={tintColor}
              />
            </View>
            <Text
              style={[styles.tabLabel, { color: tintColor, fontWeight: isFocused ? '600' : '500' }]}
              numberOfLines={1}>
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    container: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: spacing.sm,
      paddingHorizontal: spacing.xs,
      ...shadows.tabBar,
    },
    tabItem: {
      flex: 1,
      minHeight: touchTarget.minHeight,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 3,
      paddingVertical: spacing.xs,
    },
    iconPill: {
      paddingHorizontal: spacing.md,
      paddingVertical: 3,
      borderRadius: radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tabLabel: {
      ...typography.micro,
      fontSize: 11,
    },
  });
}
