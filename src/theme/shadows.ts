import { Platform, type ViewStyle } from 'react-native';

export const shadows: Record<'card' | 'tabBar' | 'button', ViewStyle> = {
  card: Platform.select({
    ios: {
      shadowColor: '#0F1B2D',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 8,
    },
    android: {
      elevation: 1,
    },
    default: {},
  }) as ViewStyle,
  tabBar: Platform.select({
    ios: {
      shadowColor: '#0F1B2D',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.05,
      shadowRadius: 10,
    },
    android: {
      elevation: 8,
    },
    default: {},
  }) as ViewStyle,
  button: Platform.select({
    ios: {
      shadowColor: '#132A4A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.14,
      shadowRadius: 6,
    },
    android: {
      elevation: 2,
    },
    default: {},
  }) as ViewStyle,
};
