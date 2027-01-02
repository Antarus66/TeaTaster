import { useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/router';

import {
  Button,
  Divider,
  LegalLinks,
  Link,
  ProviderActions,
  Text,
  type SignInProvider,
} from '@/design-system';

import { SignInContext } from '@/features/account/hooks/contexts/signInContext';
import { useSignInProviders } from '@/features/account/hooks/session/useSignInProviders';

import { useSession } from '@/features/account/hooks/useSession';
import styles from '@/features/account/components/SignInOptions/SignInOptions.module.css';

export function SignInOptions({ includeEmail = false }: { includeEmail?: boolean }) {
  const { t } = useTranslation();
  const { status, start, retry } = useContext(SignInContext);
  const providers = useSignInProviders();
  const [offline, setOffline] = useState(false);
  const { pathname } = useRouter();
  const { emailActions } = useSession();
  const email = includeEmail && emailActions?.signIn;
  const emailHref = ['/new-degustation', '/collection', '/membership/invitation'].includes(pathname)
    ? '/account/sign-in?next=' + encodeURIComponent(pathname)
    : '/account/sign-in';

  if (status === 'loading') return <Text role="status">{t('ui.loading')}</Text>;

  const unavailable = status === 'failed' || (!providers.length && !email);
  const providerLabel = (provider: string) => t('ui.provider', { provider });

  const signIn = (provider: SignInProvider) => {
    const disconnected = !navigator.onLine;
    setOffline(disconnected);

    if (!disconnected) start(provider);
  };

  return (
    <>
      <LegalLinks />
      {unavailable ? (
        <Text tone="error" role="alert">
          {t('ui.signInUnavailable')}
        </Text>
      ) : (
        <ProviderActions enabled={providers} label={providerLabel} onSelect={signIn} />
      )}
      {email && (
        <div className={styles.flow}>
          {providers.length > 0 && (
            <div className={styles.divider}>
              <Divider />
              <Text tone="muted">{t('passwordAccount.or')}</Text>
              <Divider />
            </div>
          )}
          <Link className={styles.link} href={emailHref}>
            {t('passwordAccount.withEmail')}
          </Link>
        </div>
      )}
      {unavailable && <Button onClick={retry}>{t('ui.retrySession')}</Button>}
      {!unavailable && offline && (
        <Text tone="error" role="alert">
          {t('ui.signInOffline')}
        </Text>
      )}
    </>
  );
}
