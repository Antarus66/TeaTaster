import { useTranslation } from 'react-i18next';

import { Button, PaperDialog } from '@/design-system';
import { countLabel, tastingDate } from '@/shared/i18n/format';
import type { Draft } from '@/features/tasting/models/draft';

import styles from '@/features/tasting/components/ChooseDraftDialog/ChooseDraftDialog.module.css';

export type DraftChoice = Pick<Draft, 'id' | 'started' | 'picks'>;

type Props<T extends DraftChoice> = {
  records: readonly T[];
  onKeep: (record: T) => void;
};

export function ChooseDraftDialog<T extends DraftChoice>({ records, onKeep }: Props<T>) {
  const { t, i18n } = useTranslation();

  const choices = records.map((record, index) => {
    const keep = () => onKeep(record);

    return (
      <Button key={record.id} onClick={keep}>
        {index === 0 ? t('ui.keepAccount') : t('ui.keepGuest')}
        <br />
        {tastingDate(record.started, i18n.language, true)} ·{' '}
        {countLabel(Object.keys(record.picks).length, i18n.language)}
      </Button>
    );
  });

  return (
    <PaperDialog open={records.length > 1} title={t('ui.chooseDraft')}>
      <div className={styles.choices}>{choices}</div>
    </PaperDialog>
  );
}
