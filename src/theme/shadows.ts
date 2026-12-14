import { Platform, type ViewStyle } from 'react-native';

export const shadows: Record<'card' | 'tabBar', ViewStyle> = {
  card: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
    },
    android: {
      elevation: 1,
    },
    default: {},
  }) as ViewStyle,
  tabBar: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
    },
    android: {
      elevation: 8,
    },
    default: {},
  }) as ViewStyle,
};
