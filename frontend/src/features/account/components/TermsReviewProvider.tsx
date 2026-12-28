import { useContext, useEffect, useState, type ReactNode } from 'react';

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
  const [snapshot, replace] = useState<ReviewRead>();
  const [later, setLater] = useState<string>();
  const read = snapshot?.source === source ? snapshot : undefined;
  const release = read?.review?.data;
  const identity = release ? release.state + '/' + release.version : 'unavailable';
  const defer = (value: boolean) => setLater(value ? identity : undefined);

  if (release && later && later !== identity) setLater(undefined);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    reviewTerms(source, signal)
      .then((review) => {
        if (!signal.aborted) replace({ source, signal, review });
      })
      .catch(() => {
        if (!signal.aborted) replace({ source, signal });
      });

    return () => controller.abort();
  }, [source]);

  // An offline refresh must not interrupt deferred local work. A new release must.
  const deferred = later !== undefined && (!release || later === identity);
  return (
    <ReviewReadContext.Provider value={{ read, deferred, defer, replace }}>
      {children}
    </ReviewReadContext.Provider>
  );
}
