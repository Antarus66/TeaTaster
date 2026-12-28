import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { Failure } from '@/shared/http';
import { languageFor, type Language } from '@/shared/i18n/format';
import { useSession } from '@/features/account/hooks/useSession';
import { RegistrationContext } from '@/features/account/hooks/contexts/registrationContext';
import {
  ReviewReadContext,
  TermsReviewContext,
  type ReviewFlow,
  type ReviewRead,
} from '@/features/account/hooks/contexts/termsReviewContext';
import { endSession } from '@/features/account/services/session';
import { acceptTerms, reviewedDocument, reviewTerms } from '@/features/account/services/terms';
import { Registration } from '@/features/account/components/Registration/Registration';

type GateProps = {
  accountPage?: boolean;
  settingsPage?: boolean;
  onReturn?: () => void;
  children: ReactNode;
};

export function RegistrationGate(props: GateProps) {
  const source = useContext(RegistrationContext);
  const flow = useContext(ReviewReadContext);

  if (!source || !flow || props.settingsPage) return props.children;

  const account = !!props.accountPage && source.data.user !== null;
  return (
    <Gate
      key={account ? 'account' : 'regular'}
      {...props}
      accountPage={account}
      pending={source.data.user === null}
      flow={flow}
    />
  );
}

type ActiveGate = GateProps & { flow: ReviewFlow; pending: boolean };

function Gate({ accountPage, onReturn, flow, children, pending }: ActiveGate) {
  const { i18n } = useTranslation();
  const locale = languageFor(i18n.language).key;
  const { failed, checking } = useSession();
  const [requested, setRequested] = useState(false);
  const { read, deferred, defer } = flow;
  const review = read?.review;
  const mode = review?.data.state;
  const available =
    mode === 'current' || mode === 'notice' || !!(review && reviewedDocument(review, locale));
  const waiting = !read || checking;
  const state = waiting ? 'waiting' : failed || !available || !mode ? 'unavailable' : mode;

  if (state === 'current' && requested) setRequested(false);

  const reopen = () => {
    if (state !== 'required' && state !== 'unavailable') return;

    defer(false);
    setRequested(true);
  };

  const leave = () => {
    defer(true);
    setRequested(false);

    if (accountPage && requested) onReturn?.();
  };

  if (pending && waiting) return null;

  // Direct account access must never wait for review discovery or a decision.
  const bypass = accountPage || mode === 'current' || deferred;

  if (!read || state === 'current' || (bypass && !requested)) {
    return (
      <TermsReviewContext.Provider value={{ state, reopen }}>
        {children}
      </TermsReviewContext.Provider>
    );
  }

  return (
    <Review
      read={read}
      locale={locale}
      available={available}
      replace={flow.replace}
      onLeave={leave}
      onAccepted={accountPage && requested ? onReturn : undefined}
    />
  );
}

type Stage = 'unchecked' | 'stale' | 'unavailable' | 'submitting' | 'submitted' | 'cancelling';

function Review({
  read,
  locale,
  available,
  replace,
  onLeave,
  onAccepted,
}: {
  read: ReviewRead;
  locale: Language;
  available: boolean;
  replace: (read: ReviewRead) => void;
  onLeave: () => void;
  onAccepted?: () => void;
}) {
  const { refresh, failed, checking } = useSession();
  const [stage, setStage] = useState<Stage>('unchecked');
  const { source, signal, review } = read;
  const pending = source.data.user === null;
  const visible = useRef(false);

  useEffect(() => {
    visible.current = true;

    return () => {
      visible.current = false;
    };
  }, []);

  async function agree() {
    if (!review || stage === 'submitting') return;

    setStage('submitting');
    try {
      await acceptTerms(review, locale);

      if (signal.aborted) return;

      setStage('submitted');
      refresh();

      if (visible.current) onAccepted?.();
    } catch (error) {
      if (signal.aborted) return;

      if (error instanceof Failure && error.status === 409) {
        try {
          const updated = await reviewTerms(source, signal);

          if (signal.aborted) return;

          replace({ source, signal, review: updated });
          setStage('stale');
          return;
        } catch {
          // A failed refresh must never restore the obsolete agreement.
        }
      }

      if (!signal.aborted) setStage('unavailable');
    }
  }

  async function leave() {
    if (!pending) {
      onLeave();
      return;
    }

    setStage('cancelling');
    try {
      await endSession(source.data);
    } catch {
      if (!signal.aborted) setStage('unavailable');
    }

    if (!signal.aborted) refresh();
  }

  const state = review?.data.state;
  // Rediscovery cannot update the immutable notice manifest in this page's bundle.
  const reloadPage = () => location.reload();
  const mode = pending ? 'registration' : state === 'notice' ? 'notice' : 'required';

  return (
    <Registration
      key={[locale, review?.data.version, stage === 'stale'].join('/')}
      mode={mode}
      stage={!available || failed || (checking && stage !== 'submitted') ? 'unavailable' : stage}
      version={review?.data.version}
      onAgree={agree}
      onRetry={review && !available ? reloadPage : refresh}
      onLeave={leave}
    />
  );
}
