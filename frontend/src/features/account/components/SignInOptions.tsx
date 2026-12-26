import { useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, ProviderActions, Text } from '@/design-system';

import { SignInContext } from '@/features/account/hooks/signInContext';

export function SignInOptions() {
  const { t } = useTranslation();
  const { status, start, retry } = useContext(SignInContext);
  const [offline, setOffline] = useState(false);

  if (status === 'loading') return <Text role="status">{t('ui.loading')}</Text>;

  return (
    <>
      {status === 'failed' ? (
        <Text tone="error" role="alert">
          {t('ui.signInUnavailable')}
        </Text>
      ) : (
        <ProviderActions
          label={(provider) => t('ui.provider', { provider })}
          onSelect={(provider) => {
            const disconnected = !navigator.onLine;
            setOffline(disconnected);

            if (!disconnected) start(provider);
          }}
        />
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
