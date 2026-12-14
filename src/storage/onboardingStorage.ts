import {
  getHasCompletedOnboarding,
  setHasCompletedOnboarding,
} from '@/src/database/ledgerRepository';
import { createOnboardingStorage, type OnboardingPreferencesAdapter } from './onboardingFactory';

export { createOnboardingStorage, type OnboardingPreferencesAdapter };

const defaultOnboardingStorage = createOnboardingStorage({
  getHasCompletedOnboarding,
  setHasCompletedOnboarding,
});

export const loadOnboardingCompleted = defaultOnboardingStorage.loadOnboardingCompleted;
export const markOnboardingCompleted = defaultOnboardingStorage.markOnboardingCompleted;
export const resetOnboarding = defaultOnboardingStorage.resetOnboarding;

/**
 * Development utility to reset first-install onboarding state without exposing
 * any reset control in production UI.
 */
export async function resetOnboardingForDev(): Promise<void> {
  if (typeof __DEV__ === 'undefined' || !__DEV__) {
    return;
  }
  await resetOnboarding();
}
