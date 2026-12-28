import { useContext, useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, TermsNotice } from '@/design-system';
import { Failure } from '@/shared/http';
import { languageFor } from '@/shared/i18n/format';
import { useSession } from '@/features/account/hooks/useSession';
import { RegistrationContext } from '@/features/account/hooks/contexts/registrationContext';
import { endSession } from '@/features/account/services/session';
import {
  acceptTerms,
  dismissNotice,
  reviewedDocument,
  reviewTerms,
} from '@/features/account/services/terms';
import type { Discovery } from '@/features/account/types/session';
import type { TermsReview } from '@/features/account/types/terms';
import { Registration } from '@/features/account/components/Registration/Registration';

export function RegistrationGate({
  accountPage = false,
  children,
}: {
  accountPage?: boolean;
  children: ReactNode;
}) {
  const source = useContext(RegistrationContext);

  // Existing members keep access to their data during a mandatory renewal.
  if (!source || (accountPage && source.data.user !== null)) return children;

  return (
    <Review key={source.data.user?.id ?? 'registration'} source={source}>
      {children}
    </Review>
  );
}

type Read = { source: Discovery; review?: TermsReview };
type Stage = 'unchecked' | 'stale' | 'unavailable' | 'submitting' | 'submitted' | 'cancelling';

function Review({ source, children }: { source: Discovery; children: ReactNode }) {
  const { t, i18n } = useTranslation();
  const locale = languageFor(i18n.language).key;
  const { refresh, failed, checking } = useSession();
  const [read, setRead] = useState<Read>();
  const [stage, setStage] = useState<Stage>('unchecked');
  const [later, defer] = useState(false);
  const review = read?.source === source ? read.review : undefined;
  const pending = source.data.user === null;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    reviewTerms(source, signal)
      .then((value) => {
        if (signal.aborted) return;

        setRead({ source, review: value });
        setStage('unchecked');
      })
      .catch(() => {
        if (signal.aborted) return;

        setRead({ source });
        setStage('unavailable');
      });

    return () => controller.abort();
  }, [source]);

  async function agree() {
    if (!review || stage === 'submitting') return;

    setStage('submitting');
    try {
      await acceptTerms(review, locale);
      setStage('submitted');
      refresh();
    } catch (error) {
      if (error instanceof Failure && error.status === 409) {
        try {
          const updated = await reviewTerms(source);
          setRead({ source, review: updated });
          setStage('stale');
          return;
        } catch {
          // A failed refresh must never restore the obsolete agreement.
        }
      }

      setStage('unavailable');
    }
  }

  async function leave() {
    if (!pending) {
      defer(true);
      return;
    }

    setStage('cancelling');
    try {
      await endSession(source.data);
      refresh();
    } catch {
      setStage('unavailable');
      refresh();
    }
  }

  const resume = () => defer(false);

  if (pending && checking) return null;

  const state = review?.data.state;

  // Keep the page in the same React position through discovery, refresh,
  // optional reading and dismissal. Only a confirmed requirement replaces it.
  if (!pending && state !== 'required') {
    // A same-account focus refresh can race a dismissal or an open reader.
    // Keep that version mounted until the new decision arrives.
    const update = read?.review?.data.state === 'notice' ? read.review : undefined;
    const unavailable = read?.source === source && !review;
    return (
      <>
        {children}
        {unavailable && <TermsNotice status="unavailable" onRetry={refresh} />}
        {update && <MemberNotice key={update.data.version} review={update} />}
      </>
    );
  }

  if (read?.source !== source) return null;

  if (later) {
    return (
      <>
        <Button variant="quiet" onClick={resume}>
          {t('registration.title')}
        </Button>
        {children}
      </>
    );
  }

  const available = review && reviewedDocument(review, locale);
  // Rediscovery cannot update the immutable notice manifest in this page's bundle.
  const reloadPage = () => location.reload();
  return (
    <Registration
      key={[locale, review?.data.version, stage === 'stale'].join('/')}
      mode={pending ? 'registration' : 'required'}
      stage={!available || failed ? 'unavailable' : stage}
      version={review?.data.version}
      onAgree={agree}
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
