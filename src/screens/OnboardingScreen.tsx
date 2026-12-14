import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  BackHandler,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FeedbackBanner } from '@/src/components/FeedbackBanner';
import {
  OfflineLedgerIllustration,
  SummaryPreviewIllustration,
  TrackTransactionsIllustration,
} from '@/src/components/OnboardingIllustrations';
import { PrimaryButton } from '@/src/components/PrimaryButton';
import { useLedgerContext } from '@/src/providers/LedgerProvider';
import { radius, spacing, touchTarget, typography, useTheme, type ThemePalette } from '@/src/theme';

interface OnboardingSlide {
  readonly id: 'track' | 'summary' | 'offline';
  readonly title: string;
  readonly description: string;
}

const ONBOARDING_SLIDES: readonly OnboardingSlide[] = [
  {
    id: 'track',
    title: 'Track Every Transaction',
    description: 'Quickly record the money you earn and the money you spend.',
  },
  {
    id: 'summary',
    title: 'See Where Your Money Goes',
    description: 'Instantly see your income, expenses, net amount, and monthly profit or loss.',
  },
  {
    id: 'offline',
    title: 'Your Ledger, Always With You',
    description:
      'Keep your records on your device and manage your ledger even without an internet connection.',
  },
];

const LAST_PAGE_INDEX = ONBOARDING_SLIDES.length - 1;

export function OnboardingScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { width: windowWidth } = useWindowDimensions();

  const { currency, completeOnboarding, isCompletingOnboarding, feedback, dismissFeedback } =
    useLedgerContext();

  const [currentPage, setCurrentPage] = useState(0);
  const horizontalScrollRef = useRef<ScrollView>(null);
  const [scrollX] = useState(() => new Animated.Value(0));
  const pageWidth = Math.max(windowWidth, 1);
  const currentPageRef = useRef(currentPage);

  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);

  const goToPage = useCallback(
    (targetIndex: number) => {
      const clamped = Math.max(0, Math.min(LAST_PAGE_INDEX, targetIndex));
      setCurrentPage(clamped);
      horizontalScrollRef.current?.scrollTo({
        x: clamped * pageWidth,
        animated: true,
      });
    },
    [pageWidth]
  );

  // Re-align pager offset cleanly only when viewport width changes (e.g. rotation).
  useEffect(() => {
    const activePage = currentPageRef.current;
    horizontalScrollRef.current?.scrollTo({
      x: activePage * pageWidth,
      animated: false,
    });
    scrollX.setValue(activePage * pageWidth);
  }, [pageWidth, scrollX]);

  // Handle Android hardware Back gracefully on screens 2 and 3.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (currentPage > 0) {
        goToPage(currentPage - 1);
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [currentPage, goToPage]);

  const handleMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = event.nativeEvent.contentOffset.x;
      const resolvedPage = Math.max(0, Math.min(LAST_PAGE_INDEX, Math.round(offsetX / pageWidth)));
      setCurrentPage(resolvedPage);
    },
    [pageWidth]
  );

  const handlePrimaryAction = useCallback(() => {
    if (currentPage < LAST_PAGE_INDEX) {
      goToPage(currentPage + 1);
    } else {
      void completeOnboarding();
    }
  }, [completeOnboarding, currentPage, goToPage]);

  const handleSkip = useCallback(() => {
    void completeOnboarding();
  }, [completeOnboarding]);

  const isLastPage = currentPage === LAST_PAGE_INDEX;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Top Bar: Back on pages 2-3, subtle brand indicator */}
      <View style={styles.topBar}>
        {currentPage > 0 ? (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => goToPage(currentPage - 1)}
            disabled={isCompletingOnboarding}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Back">
            <Ionicons name="arrow-back" size={18} color={colors.textPrimary} />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.backPlaceholder} />
        )}

        <View style={styles.brandPill} accessible accessibilityLabel="Daily Ledger">
          <Ionicons name="book-outline" size={14} color={colors.brand.navy} />
          <Text style={styles.brandPillText}>Daily Ledger</Text>
        </View>

        <View style={styles.topRightSpacer} />
      </View>

      {feedback ? (
        <View style={styles.feedbackWrapper}>
          <FeedbackBanner feedback={feedback} onDismiss={dismissFeedback} />
        </View>
      ) : null}

      {/* Swipeable Onboarding Pages */}
      <Animated.ScrollView
        ref={horizontalScrollRef}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        scrollEnabled={!isCompletingOnboarding}
        scrollEventThrottle={16}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
          useNativeDriver: true,
        })}
        style={styles.pager}>
        {ONBOARDING_SLIDES.map((slide) => (
          <View key={slide.id} style={{ width: pageWidth, flex: 1 }}>
            <ScrollView
              nestedScrollEnabled
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.slideScrollContent}>
              <View style={styles.illustrationSlot}>
                {slide.id === 'track' ? (
                  <TrackTransactionsIllustration currency={currency} />
                ) : slide.id === 'summary' ? (
                  <SummaryPreviewIllustration currency={currency} />
                ) : (
                  <OfflineLedgerIllustration />
                )}
              </View>

              <View style={styles.copyBlock}>
                <Text style={styles.title}>{slide.title}</Text>
                <Text style={styles.description}>{slide.description}</Text>
              </View>
            </ScrollView>
          </View>
        ))}
      </Animated.ScrollView>

      {/* Bottom Controls: Pagination + Primary CTA + Skip */}
      <View style={styles.footer}>
        <View
          style={styles.dotsRow}
          accessible
          accessibilityLabel={`Page ${currentPage + 1} of ${ONBOARDING_SLIDES.length}`}>
          {ONBOARDING_SLIDES.map((slide, index) => {
            const inputRange = [
              (index - 1) * pageWidth,
              index * pageWidth,
              (index + 1) * pageWidth,
            ];
            const dotScaleX = scrollX.interpolate({
              inputRange,
              outputRange: [0.8, 2.2, 0.8],
              extrapolate: 'clamp',
            });
            const dotOpacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.3, 1, 0.3],
              extrapolate: 'clamp',
            });

            return (
              <Animated.View
                key={slide.id}
                style={[
                  styles.dot,
                  {
                    opacity: dotOpacity,
                    transform: [{ scaleX: dotScaleX }],
                    backgroundColor: colors.primary,
                  },
                ]}
              />
            );
          })}
        </View>

        <View style={styles.ctaContainer}>
          <PrimaryButton
            label={isLastPage ? 'Get Started' : 'Next'}
            iconName={isLastPage ? 'checkmark' : 'arrow-forward'}
            loading={isLastPage && isCompletingOnboarding}
            disabled={isCompletingOnboarding}
            onPress={handlePrimaryAction}
            accessibilityLabel={isLastPage ? 'Get Started' : 'Next'}
          />
        </View>

        <View style={styles.skipSlot}>
          {!isLastPage ? (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleSkip}
              disabled={isCompletingOnboarding}
              style={styles.skipButton}
              accessibilityRole="button"
              accessibilityLabel="Skip onboarding">
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.xs,
      minHeight: touchTarget.minHeight,
    },
    backButton: {
      minHeight: touchTarget.minHeight,
      minWidth: 72,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingRight: spacing.sm,
    },
    backText: {
      ...typography.subheading,
      color: colors.textPrimary,
    },
    backPlaceholder: {
      minHeight: touchTarget.minHeight,
      minWidth: 72,
    },
    brandPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radius.pill,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    brandPillText: {
      ...typography.caption,
      color: colors.textPrimary,
      fontWeight: '600',
    },
    topRightSpacer: {
      minWidth: 72,
    },
    feedbackWrapper: {
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.xs,
    },
    pager: {
      flex: 1,
    },
    slideScrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.lg,
      gap: spacing.xxxl,
    },
    illustrationSlot: {
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    copyBlock: {
      width: '100%',
      maxWidth: 360,
      alignItems: 'center',
      gap: spacing.md,
    },
    title: {
      ...typography.title,
      color: colors.textPrimary,
      textAlign: 'center',
    },
    description: {
      ...typography.body,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
    },
    footer: {
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.sm,
      paddingBottom: spacing.md,
      gap: spacing.md,
    },
    dotsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.md,
      paddingVertical: spacing.xs,
    },
    dot: {
      width: 10,
      height: 8,
      borderRadius: radius.pill,
    },
    ctaContainer: {
      width: '100%',
    },
    skipSlot: {
      minHeight: touchTarget.minHeight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    skipButton: {
      minHeight: touchTarget.minHeight,
      minWidth: 120,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
    },
    skipText: {
      ...typography.subheading,
      color: colors.textSecondary,
    },
  });
}
