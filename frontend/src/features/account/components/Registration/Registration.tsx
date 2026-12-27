import { useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Button,
  Checkbox,
  Heading,
  Landscape,
  LegalFooter,
  LegalLinks,
} from '@/design-system';

import styles from '@/features/account/components/Registration/Registration.module.css';

type Stage = 'unchecked' | 'stale' | 'unavailable' | 'submitting' | 'submitted' | 'cancelling';
type Mode = 'registration' | 'required' | 'notice';

export function Registration({
  mode,
  stage,
  version,
  onAgree,
  onRetry,
  onLeave,
}: {
  mode: Mode;
  stage: Stage;
  version?: string;
  onAgree: () => void;
  onRetry: () => void;
  onLeave: () => void;
}) {
  const { t } = useTranslation();
  const [checked, setChecked] = useState(false);
  const registering = mode === 'registration';
  const unavailable = stage === 'unavailable';
  const submitted = stage === 'submitting' || stage === 'submitted';
  const busy = submitted || stage === 'cancelling';
  const toggle = (event: ChangeEvent<HTMLInputElement>) => setChecked(event.currentTarget.checked);
  const submit = () => {
    if (checked && !busy) onAgree();
  };
  return (
    <div className={styles.viewport}>
      <main className={styles.main}>
        <div className={styles.hero}>
          <Heading level={1}>
            {registering ? t('registration.join') : t('registration.title')}
          </Heading>
          <div>
            <Landscape scene="terraces" />
          </div>
        </div>
        <section>
          <p>{t('registration.' + mode)}</p>
          <LegalLinks version={version} />
          {stage === 'stale' && <Alert>{t('registration.stale')}</Alert>}
          {unavailable && <Alert>{t('registration.unavailable')}</Alert>}
          {stage === 'submitted' && <p role="status">{t('registration.submitted')}</p>}
          {!unavailable && mode !== 'notice' && (
            <label className={styles.choice}>
              <Checkbox disabled={busy} checked={checked || submitted} onChange={toggle} />
              {t('registration.agree')}
            </label>
          )}
          <div className={styles.actions}>
            {unavailable ? (
              <Button onClick={onRetry}>{t('ui.retry')}</Button>
            ) : (
              mode !== 'notice' && (
                <Button variant="primary" busy={busy} disabled={!checked} onClick={submit}>
                  {registering ? t('registration.join') : t('registration.accept')}
                </Button>
              )
            )}
            <Button variant="quiet" disabled={busy} onClick={onLeave}>
              {registering
                ? t('ui.cancel')
                : mode === 'notice'
                  ? t('ui.close')
                  : t('registration.later')}
            </Button>
          </div>
        </section>
      </main>
      <LegalFooter />
    </div>
  );
}
