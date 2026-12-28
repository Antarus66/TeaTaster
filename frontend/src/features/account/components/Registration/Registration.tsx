import { useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Button,
  Checkbox,
  Landscape,
  LegalFooter,
  LegalLinks,
  Spread,
} from '@/design-system';
import { notice } from '@/shared/models/notices';

import styles from '@/features/account/components/Registration/Registration.module.css';

type Stage = 'unchecked' | 'stale' | 'unavailable' | 'submitting' | 'submitted' | 'cancelling';
type Mode = 'registration' | 'required' | 'notice';

type DecisionProps = {
  mode: Mode;
  stage: Stage;
  onAgree: () => void;
  onRetry: () => void;
  onLeave: () => void;
};

export function Registration({ version, ...decision }: DecisionProps & { version?: string }) {
  const { t, i18n } = useTranslation();
  const { mode, stage } = decision;
  const entry = version ? notice('terms', i18n.language, version) : undefined;
  const unavailable = stage === 'unavailable' || !entry;

  return (
    <Spread
      title={t(mode === 'registration' ? 'registration.join' : 'registration.title')}
      subtitle={entry && t('registration.version', { version: entry.version })}
      description={t('registration.' + mode)}
      footer={<LegalFooter attributionOnly />}
    >
      <LegalLinks layout="panel" version={entry?.version} />
      <Landscape scene="terraces" feathered />
      <Decision
        key={[mode, i18n.language, version, stage === 'stale', unavailable].join('/')}
        {...decision}
        stage={unavailable ? 'unavailable' : stage}
      />
    </Spread>
  );
}

function Decision({ mode, stage, onAgree, onRetry, onLeave }: DecisionProps) {
  const { t } = useTranslation();
  const [checked, setChecked] = useState(false);
  const registering = mode === 'registration';
  const unavailable = stage === 'unavailable';
  const needsChoice = !unavailable && mode !== 'notice';
  const submitted = stage === 'submitting' || stage === 'submitted';
  const busy = submitted || stage === 'cancelling';
  const leaveLabel = registering
    ? 'ui.cancel'
    : mode === 'notice'
      ? 'ui.close'
      : 'registration.later';
  const toggle = (event: ChangeEvent<HTMLInputElement>) => setChecked(event.currentTarget.checked);
  const submit = () => {
    if (needsChoice && checked && !busy) onAgree();
  };

  return (
    <>
      {stage === 'stale' && <Alert>{t('registration.stale')}</Alert>}
      {unavailable && <Alert>{t('registration.unavailable')}</Alert>}
      {stage === 'submitted' && <p role="status">{t('registration.submitted')}</p>}
      {needsChoice && (
        <label className={styles.choice}>
          <Checkbox disabled={busy} checked={checked || submitted} onChange={toggle} />
          {t('registration.agree')}
        </label>
      )}
      <div className={styles.actions}>
        {needsChoice && (
          <Button variant="primary" busy={submitted} disabled={!checked || busy} onClick={submit}>
            {t(registering ? 'registration.join' : 'registration.accept')}
          </Button>
        )}
        {unavailable && <Button onClick={onRetry}>{t('ui.retry')}</Button>}
        <Button
          variant={mode === 'notice' ? 'primary' : 'quiet'}
          busy={stage === 'cancelling'}
          disabled={busy}
          onClick={onLeave}
        >
          {t(leaveLabel)}
        </Button>
      </div>
    </>
  );
}
