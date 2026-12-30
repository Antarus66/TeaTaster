import { useTranslation } from 'react-i18next';

import { Button, Heading, Spread, Text } from '@/design-system';
import { DraftControls, type LocalDraftProps } from '@/features/sharing';

import styles from '@/features/shell/components/Settings/Settings.module.css';

type SettingsProps = {
  drafts: LocalDraftProps;
  back: () => void;
  fromHome?: boolean;
  disconnected?: boolean;
};

export function Settings({ drafts, back, fromHome, disconnected }: SettingsProps) {
  const { t } = useTranslation();
  const resumable = !fromHome && (drafts.draft === 'available' || drafts.draft === 'pending');

  return (
    <Spread title={t('settings.title')} subtitle={t('settings.device')} compactTitle>
      <div className={styles.settings}>
        <Heading size="card">{t('ui.localDrafts')}</Heading>
        <DraftControls {...drafts} />
        {disconnected && <Text role="status">{t('settings.reconnect')}</Text>}
        <Button className={styles.back} variant="quiet" disabled={disconnected} onClick={back}>
          {t(resumable ? 'settings.back' : 'ui.home')}
        </Button>
      </div>
    </Spread>
  );
}
