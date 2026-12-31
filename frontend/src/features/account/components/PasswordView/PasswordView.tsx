import { useTranslation } from 'react-i18next';

import { Alert, Button, LegalFooter, Link, Spread, Text } from '@/design-system';

import {
  PasswordForm,
  type FormKind,
} from '@/features/account/components/PasswordView/PasswordForm';
import styles from '@/features/account/components/PasswordView/PasswordView.module.css';

export type PasswordScreen =
  | { kind: FormKind; email?: string }
  | { kind: 'waiting' | 'unavailable' | 'expired-verification' | 'expired-reset' }
  | { kind: 'verify' | 'check-email' | 'reset-sent'; email?: string }
  | { kind: 'verified' | 'reset-done' };

const titles = {
  'sign-in': ['signIn', 'enterDescription'],
  'sign-up': ['create', 'createDescription'],
  'request-reset': ['reset', 'resetHint'],
  'set-password': ['setPassword', 'setPasswordHint'],
  proof: ['proof', 'proofHint'],
  waiting: ['signIn', undefined],
  unavailable: ['signIn', undefined],
  'expired-verification': ['expired', 'expiredHint'],
  'expired-reset': ['expired', 'expiredHint'],
  verify: ['verify', 'verifyHint'],
  verified: ['verified', 'verifiedHint'],
  'check-email': ['verificationSent', 'verificationHint'],
  'reset-sent': ['resetSent', 'resetSentHint'],
  'reset-done': ['resetDone', 'resetDoneHint'],
} as const;

export function PasswordView({
  screen,
  signUp,
  reset,
  next,
  busy,
  error,
  onSubmit,
  onConfirm,
  onRetry,
}: {
  screen: PasswordScreen;
  signUp: boolean;
  reset: boolean;
  next?: string;
  busy?: boolean;
  error?: string;
  onSubmit: (data: { email: string; password: string }) => void;
  onConfirm: () => void;
  onRetry: () => void;
}) {
  const { t } = useTranslation(undefined, { keyPrefix: 'passwordAccount' });
  const { kind } = screen;
  const [title, description] = titles[kind];
  const returnQuery = next && next !== '/' ? '?next=' + encodeURIComponent(next) : '';
  const signInLink = '/account/sign-in' + returnQuery;
  const signUpLink = '/account/sign-up' + returnQuery;
  const email = 'email' in screen ? screen.email : undefined;
  const form =
    kind === 'sign-in' ||
    kind === 'sign-up' ||
    kind === 'proof' ||
    kind === 'request-reset' ||
    kind === 'set-password';

  return (
    <Spread
      title={t(title)}
      description={description ? t(description) : undefined}
      footer={<LegalFooter />}
    >
      <div className={styles.flow}>
        {form && (
          <PasswordForm
            key={kind}
            kind={kind}
            email={email}
            busy={busy}
            error={error}
            onSubmit={onSubmit}
          />
        )}
        {!form && error && <Alert>{t(error)}</Alert>}
        {!form && email && (
          <p className={styles.address}>
            <strong>{email}</strong>
          </p>
        )}
        {kind === 'waiting' && <Text role="status">{t('loading')}</Text>}
        {kind === 'unavailable' && (
          <>
            {!error && <Alert>{t('unavailable')}</Alert>}
            <Button className={styles.action} onClick={onRetry}>
              {t('tryAgain')}
            </Button>
          </>
        )}
        {kind === 'verify' && (
          <Button className={styles.action} variant="primary" busy={busy} onClick={onConfirm}>
            {t('confirm')}
          </Button>
        )}
        {kind === 'sign-in' && reset && (
          <Link className={styles.link} href="/account/password-reset">
            {t('forgot')}
          </Link>
        )}
        {kind === 'sign-in' && signUp && (
          <div className={styles.switch}>
            <Text tone="muted">{t('newHere')}</Text>
            <Link className={styles.link} href={signUpLink}>
              {t('create')}
            </Link>
          </div>
        )}
        {kind === 'sign-up' && (
          <div className={styles.switch}>
            <Text tone="muted">{t('already')}</Text>
            <Link className={styles.link} href={signInLink}>
              {t('signIn')}
            </Link>
          </div>
        )}
        {(kind === 'check-email' || kind === 'expired-verification') && (
          <Button className={styles.action} onClick={onRetry}>
            {t(kind === 'check-email' ? 'wrongAddress' : 'signIn')}
          </Button>
        )}
        {kind === 'expired-reset' && (
          <Button className={styles.action} onClick={onRetry}>
            {t('sendReset')}
          </Button>
        )}
        {kind === 'proof' && (
          <Link className={styles.link} href="/account">
            {t('backToAccount')}
          </Link>
        )}
        {['verified', 'request-reset', 'reset-sent', 'set-password', 'reset-done'].includes(
          kind,
        ) && (
          <Link className={styles.link} href={signInLink}>
            {t('signIn')}
          </Link>
        )}
      </div>
    </Spread>
  );
}
