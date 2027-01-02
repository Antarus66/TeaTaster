import Head from 'next/head';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, MembershipInvitation, Panel, Text } from '@/design-system';
import { useAccount, useSession } from '@/features/account';
import { Failure } from '@/shared/http';
import {
  acceptInvitation,
  inspectInvitation,
  requestInvitationProof,
  resumeInvitation,
} from '@/features/memberships/services/invitation';
import type {
  InvitationEnvelope,
  InvitationPreview,
} from '@/features/memberships/types/invitation.types';
import { messages } from './copy';
import styles from './InvitationPage.module.css';

export function InvitationPage() {
  const { i18n } = useTranslation();
  const locale = i18n.language === 'ua' || i18n.language === 'cs' ? i18n.language : 'en';
  const text = messages[locale];
  const { user, failed: sessionFailed, login, refresh } = useSession();
  const account = useAccount(user || undefined);
  const accountName = user?.name || account?.account?.data.email || (user ? user.id : undefined);
  const token = useRef<string | undefined>(undefined);
  const acceptedOwner = useRef<string | undefined>(undefined);
  const owner = user?.id;
  const sessionReady = user !== undefined;
  const currentOwner = useRef(owner);
  useEffect(() => {
    currentOwner.current = owner;
  }, [owner]);
  const [preview, setPreview] = useState<InvitationPreview>();
  const [previewOwner, setPreviewOwner] = useState<string>();
  const [source, setSource] = useState<InvitationEnvelope>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [code, setCode] = useState('');
  const [phase, setPhase] = useState<
    'loading' | 'guest' | 'ready' | 'proof' | 'accepted' | 'failed'
  >('loading');
  const [attempt, retry] = useState(0);

  useEffect(() => {
    if (!sessionReady || sessionFailed) return;

    if (acceptedOwner.current && acceptedOwner.current === owner) return;

    if (token.current === undefined) {
      token.current = window.location.hash.slice(1);

      if (window.location.hash) {
        history.replaceState(history.state, '', location.pathname + location.search);
      }
    }

    const controller = new AbortController();
    const initial = token.current;
    async function load() {
      try {
        const inspected = initial ? await inspectInvitation(initial, controller.signal) : undefined;

        if (inspected) token.current = '';

        if (owner) {
          const result = await resumeInvitation(controller.signal);

          if (controller.signal.aborted) return;

          setSource(result);
          setPreviewOwner(owner);
          setPreview(result.data);
          setPhase('ready');
        } else if (inspected) {
          if (controller.signal.aborted) return;

          setPreviewOwner('guest');
          setPreview(inspected);
          setPhase('guest');
        } else {
          const resumed = await import('@/shared/http').then(({ api }) =>
            api<InvitationPreview>('membership-invitations/inspect/', undefined, 'GET', {
              signal: controller.signal,
            }),
          );

          if (controller.signal.aborted) return;

          setPreviewOwner('guest');
          setPreview(resumed);
          setPhase('guest');
        }
      } catch {
        if (!controller.signal.aborted) setPhase('failed');
      }
    }
    void load();
    return () => controller.abort();
  }, [owner, sessionReady, sessionFailed, attempt]);

  async function sendCode() {
    if (!source) return;

    setBusy(true);
    setError('');
    try {
      const account = owner;
      await requestInvitationProof(source, locale);

      if (currentOwner.current !== account) return;

      setPhase('proof');
      setError(text.sent);
    } catch {
      setError(text.unavailable);
    } finally {
      setBusy(false);
    }
  }
  async function accept() {
    if (!source || !user) return;

    setBusy(true);
    setError('');
    try {
      const account = user.id;
      await acceptInvitation(source, account, code);

      if (currentOwner.current !== account) return;

      acceptedOwner.current = account;
      setPhase('accepted');
      refresh();
    } catch (failure) {
      setError(
        failure instanceof Failure && failure.status === 403 ? text.proof : text.unavailable,
      );
    } finally {
      setBusy(false);
    }
  }
  const retryPage = () => {
    setPhase('loading');
    refresh();
    retry(attempt + 1);
  };
  const duration =
    preview?.duration_months === null
      ? text.lifetime
      : `${preview?.duration_months} ${text.months}`;
  return (
    <main className={styles.page}>
      <Head>
        <meta name="referrer" content="no-referrer" />
      </Head>
      {phase === 'loading' && (
        <Panel>
          <Text role="status">{text.loading}</Text>
        </Panel>
      )}
      {(phase === 'failed' || sessionFailed) && (
        <Panel>
          <Text role="alert">{text.failed}</Text>
          <Button onClick={retryPage}>{text.retry}</Button>
        </Panel>
      )}
      {preview &&
        previewOwner === (owner ?? 'guest') &&
        phase !== 'loading' &&
        phase !== 'failed' &&
        !sessionFailed &&
        sessionReady && (
          <MembershipInvitation
            copy={{ ...text, duration }}
            plan={preview.plan}
            name={accountName}
            phase={phase}
            code={code}
            busy={busy}
            error={error || undefined}
            onCode={setCode}
            onSignIn={login}
            onAccept={accept}
            onRequestCode={sendCode}
          />
        )}
    </main>
  );
}
