import { useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, LegalLinks, ProviderActions, Text, type SignInProvider } from '@/design-system';

import { SignInContext } from '@/features/account/hooks/contexts/signInContext';
import { useSignInProviders } from '@/features/account/hooks/session/useSignInProviders';

export function SignInOptions() {
  const { t } = useTranslation();
  const { status, start, retry } = useContext(SignInContext);
  const providers = useSignInProviders();
  const [offline, setOffline] = useState(false);

  if (status === 'loading') return <Text role="status">{t('ui.loading')}</Text>;

  const unavailable = status === 'failed' || !providers.length;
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
      {unavailable && <Button onClick={retry}>{t('ui.retrySession')}</Button>}
      {!unavailable && offline && (
        <Text tone="error" role="alert">
          {t('ui.signInOffline')}
        </Text>
      )}
    </>
  );
}
