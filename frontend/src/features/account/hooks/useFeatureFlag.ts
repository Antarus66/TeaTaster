import { useSession } from '@/features/account/hooks/useSession';
import type { FeatureFlag } from '@/features/account/types/session';

export function useFeatureFlag(key: FeatureFlag): boolean {
  const { featureFlags } = useSession();
  return featureFlags?.[key] === true;
}
