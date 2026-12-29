import { useTranslation } from 'react-i18next';
import { ActionRow, Alert, Button, EmptyState, Text } from '@/design-system';
import { HistoryAlbum } from '@/features/history/components/HistoryAlbum/HistoryAlbum';

import type { TimelineData } from '@/features/history/types/history.types';

import styles from '@/features/history/components/history.module.css';

type HistoryResultsProps = {
  data?: TimelineData;
  error: boolean;
  filtered: boolean;
  pending: boolean;
  clear: () => void;
  retry?: () => void;
  start: () => void;
};

export default function HistoryResults({
  data,
  error,
  filtered,
  pending,
  clear,
  retry,
  start,
}: HistoryResultsProps) {
  const { t } = useTranslation();

  if (pending) return <p role="status">{t('ui.loading')}</p>;

  if (error) {
    return (
      <Alert>
        {t('ui.fetchError')}
        {retry && <Button onClick={retry}>{t('ui.retry')}</Button>}
      </Alert>
    );
  }

  if (!data?.total) {
    return filtered ? (
      <div className={styles.zero}>
        <EmptyState
          title={t('ui.noResults')}
          actions={
            <ActionRow className={styles.actions}>
              <Button variant="primary" onClick={clear}>
                {t('ui.clearAll')}
              </Button>
              <Button onClick={start}>{t('degustation.start-degustation')}</Button>
            </ActionRow>
          }
        >
          <p>
            <Text tone="muted">{t('ui.noResultsHelp')}</Text>
          </p>
        </EmptyState>
      </div>
    ) : (
      <p>{t('degustation.no-degustations')}</p>
    );
  }

  return <HistoryAlbum results={data.results} />;
}
