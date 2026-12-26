import React from 'react';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';

import { localizedLabel, tastingDate } from '@/shared/i18n/format';
import {
  ActionRow,
  Alert,
  Button,
  ChipList,
  EmptyState,
  FlavorChip,
  RecordCard,
  Text,
} from '@/design-system';

import type { TimelineData } from '@/features/history/types/history.types';

import styles from '@/features/history/components/history.module.css';
import listingStyles from '@/design-system/styles/layout/listing.module.css';

type HistoryResultsProps = {
  data?: TimelineData;
  error: boolean;
  filtered: boolean;
  pending: boolean;
  clear: () => void;
  start: () => void;
};

function HistoryRecord({ record }: { record: TimelineData['results'][number] }) {
  const { t, i18n } = useTranslation();
  const { language } = i18n;
  const chips = record.choices.map((choice) => (
    <FlavorChip
      key={choice.id}
      variant="history"
      label={localizedLabel(choice, language)}
      color={choice.color}
      className="pill"
    />
  ));

  return (
    <RecordCard className={`record ${styles.record} ${styles.card}`}>
      <div>
        <Link href={'/tastings/' + record.id}>{record.tea.name}</Link>
        <time dateTime={record.started_at}>{tastingDate(record.started_at, language)}</time>
      </div>
      <div>
        <span>{[record.tea.type_name, record.tea.producer].filter(Boolean).join(' · ')}</span>
        {!!record.rating && (
          <span role="img" aria-label={t('ui.ratingOf', { value: record.rating })}>
            {'★'.repeat(record.rating)}
          </span>
        )}
      </div>
      <ChipList className={`chips ${listingStyles.chips}`}>{chips}</ChipList>
    </RecordCard>
  );
}

export default function HistoryResults({
  data,
  error,
  filtered,
  pending,
  clear,
  start,
}: HistoryResultsProps) {
  const { t } = useTranslation();

  if (pending) return <p role="status">{t('ui.loading')}</p>;

  if (error) return <Alert>{t('ui.fetchError')}</Alert>;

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

  const records = data.results.map((record) => <HistoryRecord key={record.id} record={record} />);

  return <>{records}</>;
}
