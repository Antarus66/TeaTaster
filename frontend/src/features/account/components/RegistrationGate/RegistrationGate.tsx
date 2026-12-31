import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { TermsNotice } from '@/design-system';
import type { TermsReview } from '@/features/account/types/terms';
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
import { awaitingRegistration, endSession } from '@/features/account/services/session';
import {
  acceptTerms,
  dismissNotice,
  reviewedDocument,
  reviewTerms,
} from '@/features/account/services/terms';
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

  const pending = awaitingRegistration(source);
  const account = !!props.accountPage && !pending;
  return (
    <Gate
      key={account ? 'account' : 'regular'}
      {...props}
      accountPage={account}
      pending={pending}
      flow={flow}
    />
  );
}

type ActiveGate = GateProps & { flow: ReviewFlow; pending: boolean };

function Gate({ accountPage, onReturn, flow, children, pending }: ActiveGate) {
  const { i18n } = useTranslation();
  const locale = languageFor(i18n.language).key;
  const { failed, checking, refresh } = useSession();
  const [requested, setRequested] = useState(false);
  const { read, deferred, defer } = flow;
  const review = read?.review;
  const mode = review?.data.state;
  const optional = mode === 'current' || mode === 'notice' || mode === 'dismissed';
  const available = optional || !!(review && reviewedDocument(review, locale));
  const waiting = !read || checking;
  const state = waiting ? 'waiting' : failed || !available || !mode ? 'unavailable' : mode;

  const resolved = optional && !failed && !checking;

  if (resolved && requested) setRequested(false);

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

  // A failed discovery is recoverable in place. A rejected agreement still
  // needs the full recovery view until the member chooses to leave it.
  const failedRead = !pending && read?.stage === 'unavailable' && read.discovery;
  const bypass = accountPage || deferred || failedRead || optional;
  const update = flow.notice;

  if (!read || resolved || (bypass && !requested)) {
    return (
      <TermsReviewContext.Provider value={{ state, reopen }}>
        {children}
        {!accountPage && failedRead && <TermsNotice status="unavailable" onRetry={refresh} />}
        {!accountPage && update && <MemberNotice key={update.data.version} review={update} />}
      </TermsReviewContext.Provider>
    );
  }

  return (
    <Review
      read={read}
      locale={locale}
      available={available}
      flow={flow}
      onLeave={leave}
      onAccepted={accountPage && requested ? onReturn : undefined}
    />
  );
}

function Review({
  read,
  locale,
  available,
  flow,
  onLeave,
  onAccepted,
}: {
  read: ReviewRead;
  locale: Language;
  available: boolean;
  flow: ReviewFlow;
  onLeave: () => void;
  onAccepted?: () => void;
}) {
  const { refresh, failed, checking } = useSession();
  const { decide, replace } = flow;
  const { source, signal, review, stage } = read;
  const pending = awaitingRegistration(source);
  const visible = useRef(false);

  useEffect(() => {
    visible.current = true;

    return () => {
      visible.current = false;
    };
  }, []);

  async function agree() {
    if (signal.aborted || (stage !== 'unchecked' && stage !== 'stale')) return;

    replace({ source, signal, review, stage: 'submitting' });
    try {
      await acceptTerms(review, locale);

      if (signal.aborted) return;

      replace({ source, signal, review, stage: 'submitted' });
      refresh();

      if (visible.current) onAccepted?.();
    } catch (error) {
      if (signal.aborted) return;

      if (error instanceof Failure && error.status === 409) {
        try {
          const updated = await reviewTerms(source, signal);

          if (signal.aborted) return;

          replace({ source, signal, review: updated, stage: 'stale' });
          return;
        } catch {
          // A failed refresh must never restore the obsolete agreement.
        }
      }

      if (!signal.aborted) replace({ source, signal, stage: 'unavailable' });
    }
  }

  async function cancel() {
    if (signal.aborted) return;

    replace({ source, signal, review, stage: 'cancelling' });
    try {
      await endSession(source.data);
    } catch {
      // Recheck the session even if the cancellation response was lost.
    }

    if (signal.aborted) return;

    replace({ source, signal, stage: 'unavailable' });
    refresh();
  }

  const submit = () => decide(agree);
  const leave = () => (pending ? decide(cancel) : onLeave());
  const state = review?.data.state;
  // Rediscovery cannot update the immutable notice manifest in this page's bundle.
  const reloadPage = () => location.reload();
  const mode = pending ? 'registration' : state === 'notice' ? 'notice' : 'required';
  const busy = stage === 'submitting' || stage === 'cancelling';
  const unavailable = !available || failed || (checking && stage !== 'submitted');

  return (
    <Registration
      key={[locale, review?.data.version, stage === 'stale'].join('/')}
      mode={mode}
      stage={!busy && unavailable ? 'unavailable' : stage}
      version={review?.data.version}
      onAgree={submit}
      onRetry={review && !available ? reloadPage : refresh}
      onLeave={leave}
    />
  );
}

function MemberNotice({ review }: { review: TermsReview }) {
  const { refresh } = useSession();
  const [status, setStatus] = useState<'ready' | 'saving' | 'failed' | 'closed'>('ready');

  async function dismiss() {
    if (status === 'saving') return;

    setStatus('saving');
    try {
      await dismissNotice(review);
      setStatus('closed');
    } catch (error) {
      setStatus('failed');

      if (error instanceof Failure && error.status === 409) refresh();
    }
  }

  if (status === 'closed') return null;

  return <TermsNotice version={review.data.version} status={status} onDismiss={dismiss} />;
}
