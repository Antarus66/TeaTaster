import { useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, LegalLinks, ProviderActions, Text, type SignInProvider } from '@/design-system';

import { SignInContext } from '@/features/account/hooks/contexts/signInContext';

export function SignInOptions() {
  const { t } = useTranslation();
  const { status, start, retry } = useContext(SignInContext);
  const [offline, setOffline] = useState(false);

  if (status === 'loading') return <Text role="status">{t('ui.loading')}</Text>;

  const providerLabel = (provider: string) => t('ui.provider', { provider });

  const signIn = (provider: SignInProvider) => {
    const disconnected = !navigator.onLine;
    setOffline(disconnected);

    if (!disconnected) start(provider);
  };

  return (
    <>
      <LegalLinks />
      {status === 'failed' ? (
        <Text tone="error" role="alert">
          {t('ui.signInUnavailable')}
        </Text>
      ) : (
        <ProviderActions label={providerLabel} onSelect={signIn} />
      )}
      {status === 'failed' && <Button onClick={retry}>{t('ui.retrySession')}</Button>}
      {status === 'ready' && offline && (
        <Text tone="error" role="alert">
          {t('ui.signInOffline')}
        </Text>
      )}
    </>
  );
}
