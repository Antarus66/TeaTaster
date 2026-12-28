import type { ReviewState } from '@/features/account/types/terms';

// Only the server can authorize a write. This decision prevents locking a local
// draft while an offered agreement is still being checked or needs attention.
export function termsForSave(state: ReviewState): 'proceed' | 'review' | 'waiting' {
  if (state === 'current' || state === 'notice' || state === 'dismissed') return 'proceed';

  if (state === 'waiting') return 'waiting';

  return 'review';
}
