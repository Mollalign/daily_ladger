import { Link, Stack } from 'expo-router';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing, typography, useTheme, type ThemePalette } from '@/src/theme';

export default function NotFoundScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ title: 'Not Found' }} />
      <View style={styles.content}>
        <Text style={styles.title}>This screen doesn&apos;t exist.</Text>
        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>Return to Daily Ledger</Text>
        </Link>
      </View>
    </SafeAreaView>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.xxl,
    },
    title: {
      ...typography.heading,
      color: colors.textPrimary,
    },
    link: {
      marginTop: spacing.lg,
      paddingVertical: spacing.sm,
    },
    linkText: {
      ...typography.subheading,
      color: colors.primary,
    },
  });
}
