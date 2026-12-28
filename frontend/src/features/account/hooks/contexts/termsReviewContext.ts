import { createContext, useContext } from 'react';

import type { Discovery } from '@/features/account/types/session';
import type { ReviewState, TermsReview } from '@/features/account/types/terms';

export const TermsReviewContext = createContext<{
  state: ReviewState;
  reopen: () => void;
}>({ state: 'current', reopen: () => {} });

export const useTermsReview = () => useContext(TermsReviewContext);

export type ReviewRead = {
  source: Discovery;
  signal: AbortSignal;
} & (
  | { stage: 'unchecked' | 'stale' | 'submitting' | 'submitted'; review: TermsReview }
  | { stage: 'cancelling'; review?: TermsReview }
  | { stage: 'unavailable'; review?: never; discovery?: boolean }
);

// Only the account gate needs access to the negotiated review and its controls.
export type ReviewFlow = {
  read?: ReviewRead;
  notice?: TermsReview;
  deferred: boolean;
  defer: (later: boolean) => void;
  decide: (action: () => Promise<void>) => Promise<void>;
  replace: (read: ReviewRead) => void;
};

export const ReviewReadContext = createContext<ReviewFlow | null>(null);
