import { useTranslation } from 'react-i18next';

import { ActionRow, Button, PaperDialog, Text } from '@/design-system';

import styles from '@/features/tasting/components/ContinueTastingDialog/ContinueTastingDialog.module.css';

type Props = {
  open: boolean;
  onClose: () => void;
  onResume: () => void;
  onDiscard: () => void;
};

export function ContinueTastingDialog({ open, onClose, onResume, onDiscard }: Props) {
  const { t } = useTranslation();

  return (
    <PaperDialog open={open} onClose={onClose} title={t('ui.continue')} closeLabel={t('ui.close')}>
      <ActionRow className={styles.actions}>
        <Button variant="primary" onClick={onResume}>
          {t('ui.resume')}
        </Button>
        <Button onClick={onDiscard}>
          <Text tone="error">{t('ui.discard')}</Text>
        </Button>
      </ActionRow>
    </PaperDialog>
  );
}
