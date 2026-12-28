import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { RegistrationContext } from '@/features/account/hooks/contexts/registrationContext';
import {
  ReviewReadContext,
  type ReviewRead,
} from '@/features/account/hooks/contexts/termsReviewContext';
import { reviewTerms } from '@/features/account/services/terms';
import type { Discovery } from '@/features/account/types/session';

export function TermsReviewProvider({ children }: { children: ReactNode }) {
  const source = useContext(RegistrationContext);

  if (!source) return children;

  return (
    <OwnerReview key={source.data.user?.id ?? 'registration'} source={source}>
      {children}
    </OwnerReview>
  );
}

function OwnerReview({ source, children }: { source: Discovery; children: ReactNode }) {
  const { read, notice, decide, replace } = useReview(source);
  const [later, setLater] = useState<string>();
  const release = read?.review?.data;
  const identity = release ? release.state + '/' + release.version : 'unavailable';
  const defer = (value: boolean) => setLater(value ? identity : undefined);

  if (release && later && later !== identity) setLater(undefined);

  // An offline refresh must not interrupt deferred local work. A new release must.
  const deferred = later !== undefined && (!release || later === identity);
  return (
    <ReviewReadContext.Provider value={{ read, notice, deferred, defer, decide, replace }}>
      {children}
    </ReviewReadContext.Provider>
  );
}

function useReview(source: Discovery) {
  const [snapshot, replace] = useState<ReviewRead>();
  const pending = useRef<Promise<void> | null>(null);
  const read = snapshot?.source === source ? snapshot : undefined;

  async function decide(action: () => Promise<void>) {
    if (pending.current) return;

    pending.current = action();
    try {
      await pending.current;
    } finally {
      pending.current = null;
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function discover() {
      // Focus can refresh the session while a decision is still reaching the server.
      if (pending.current) await pending.current;

      if (signal.aborted) return;

      try {
        const review = await reviewTerms(source, signal);

        if (!signal.aborted) replace({ source, signal, review, stage: 'unchecked' });
      } catch {
        if (!signal.aborted) replace({ source, signal, stage: 'unavailable', discovery: true });
      }
    }

    void discover();
    return () => controller.abort();
  }, [source]);

  // Keep the same version mounted through a focus refresh within this owner.
  const notice = snapshot?.review?.data.state === 'notice' ? snapshot.review : undefined;
  return { read, notice, decide, replace };
}
