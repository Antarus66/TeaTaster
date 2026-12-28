import { useTranslation } from 'react-i18next';

import { Button, Heading, Spread } from '@/design-system';
import { DraftControls, type LocalDraftProps } from '@/features/sharing';

import styles from '@/features/shell/components/Settings/Settings.module.css';

type SettingsProps = {
  drafts: LocalDraftProps;
  back: () => void;
  fromHome?: boolean;
};

export function Settings({ drafts, back, fromHome }: SettingsProps) {
  const { t } = useTranslation();
  const resumable = !fromHome && (drafts.draft === 'available' || drafts.draft === 'pending');

  return (
    <Spread title={t('settings.title')} subtitle={t('settings.device')}>
      <div className={styles.settings}>
        <Heading size="card">{t('ui.localDrafts')}</Heading>
        <DraftControls {...drafts} />
        <Button className={styles.back} variant="quiet" onClick={back}>
          {t(resumable ? 'settings.back' : 'ui.home')}
        </Button>
      </div>
    </Spread>
  );
}
