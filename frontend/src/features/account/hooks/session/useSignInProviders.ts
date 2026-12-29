import { useFeatureFlag } from '@/features/account/hooks/useFeatureFlag';
import { useSession } from '@/features/account/hooks/useSession';
import { FEATURE_FLAGS } from '@/shared/constants/featureFlags';

export function useSignInProviders() {
  const { featureFlags, offeredProviders = [] } = useSession();
  const enabled = {
    google: useFeatureFlag(FEATURE_FLAGS.AUTH_GOOGLE),
    facebook: useFeatureFlag(FEATURE_FLAGS.AUTH_FACEBOOK),
    github: useFeatureFlag(FEATURE_FLAGS.AUTH_GITHUB),
  };

  // Older servers advertised sign-in actions before they published provider decisions.
  const legacy =
    featureFlags?.[FEATURE_FLAGS.AUTH_GOOGLE] === undefined &&
    featureFlags?.[FEATURE_FLAGS.AUTH_FACEBOOK] === undefined &&
    featureFlags?.[FEATURE_FLAGS.AUTH_GITHUB] === undefined;

  return offeredProviders.filter((provider) => legacy || enabled[provider]);
}
