import type { TermsReview } from '@/features/account/types/terms';

type ReviewState = TermsReview['data']['state'] | 'waiting' | 'unavailable';

// Only the server can authorize a write. This decision prevents locking a local
// draft while an offered agreement is still being checked or needs attention.
export function termsForSave(state: ReviewState): 'proceed' | 'review' | 'waiting' {
  if (state === 'current' || state === 'notice') return 'proceed';

  if (state === 'waiting') return 'waiting';

  return 'review';
}
