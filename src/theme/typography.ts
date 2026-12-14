import { Platform, type TextStyle } from 'react-native';

const tabularStyle: TextStyle = {
  fontVariant: ['tabular-nums'],
};

export const typography = {
  display: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 34,
    letterSpacing: -0.5,
    ...tabularStyle,
  } satisfies TextStyle,

  title: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 28,
    letterSpacing: -0.3,
  } satisfies TextStyle,

  sectionEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 16,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  } satisfies TextStyle,

  heading: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 24,
    letterSpacing: -0.2,
  } satisfies TextStyle,

  subheading: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  } satisfies TextStyle,

  body: {
    fontSize: 15,
    fontWeight: '400',
    lineHeight: 20,
  } satisfies TextStyle,

  caption: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  } satisfies TextStyle,

  micro: {
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 14,
    letterSpacing: 0.3,
  } satisfies TextStyle,

  heroAmount: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 30,
    letterSpacing: -0.4,
    ...tabularStyle,
  } satisfies TextStyle,

  metricAmount: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 24,
    letterSpacing: -0.2,
    ...tabularStyle,
  } satisfies TextStyle,

  rowAmount: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
    ...tabularStyle,
  } satisfies TextStyle,

  monoFallback: {
    fontFamily: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }),
    ...tabularStyle,
  } satisfies TextStyle,
} as const;
