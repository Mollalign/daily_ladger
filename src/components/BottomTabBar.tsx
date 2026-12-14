import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/tabs';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadows, spacing, touchTarget, typography } from '@/src/theme';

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
        const tintColor = isFocused ? colors.primary : colors.textMuted;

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
          <Pressable
            key={route.key}
            onPress={handlePress}
            onLongPress={handleLongPress}
            style={({ pressed }) => [styles.tabItem, pressed && styles.tabItemPressed]}
            accessibilityRole="tab"
            accessibilityState={{ selected: isFocused }}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? `${label} tab`}>
            <Ionicons name={isFocused ? meta.active : meta.inactive} size={22} color={tintColor} />
            <Text
              style={[styles.tabLabel, { color: tintColor, fontWeight: isFocused ? '600' : '500' }]}
              numberOfLines={1}>
              {label}
            </Text>
            <View
              style={[
                styles.activeIndicator,
                { backgroundColor: isFocused ? colors.primary : 'transparent' },
              ]}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.sm,
    ...shadows.tabBar,
  },
  tabItem: {
    flex: 1,
    minHeight: touchTarget.minHeight,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: spacing.xs,
  },
  tabItemPressed: {
    opacity: 0.75,
  },
  tabLabel: {
    ...typography.micro,
    fontSize: 11,
  },
  activeIndicator: {
    width: 16,
    height: 3,
    borderRadius: radius.pill,
    marginTop: 2,
  },
});
