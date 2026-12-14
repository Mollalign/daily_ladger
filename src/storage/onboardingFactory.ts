export interface OnboardingPreferencesAdapter {
  getHasCompletedOnboarding: () => Promise<boolean>;
  setHasCompletedOnboarding: (completed: boolean) => Promise<void>;
}

/**
 * Separates first-install onboarding preference access from transaction data.
 * Pure factory free of React Native / Expo runtime imports for unit testing.
 */
export function createOnboardingStorage(adapter: OnboardingPreferencesAdapter) {
  return {
    loadOnboardingCompleted: () => adapter.getHasCompletedOnboarding(),
    markOnboardingCompleted: () => adapter.setHasCompletedOnboarding(true),
    resetOnboarding: () => adapter.setHasCompletedOnboarding(false),
  };
}
