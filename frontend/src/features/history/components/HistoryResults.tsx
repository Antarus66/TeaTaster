import React from 'react';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';

import { tastingDate } from '@/shared/i18n/format';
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

export default function HistoryResults({
  data,
  error,
  filtered,
  pending,
  clear,
  start,
}: {
  data?: TimelineData;
  error: boolean;
  filtered: boolean;
  pending: boolean;
  clear: () => void;
  start: () => void;
}) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'ua' ? 'ua' : 'en';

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

  const records = data.results.map((r) => {
    const chips = r.choices.map((c) => (
      <FlavorChip key={c.id} variant="history" label={c[lang]} color={c.color} className="pill" />
    ));

    return (
      <RecordCard key={r.id} className={`record ${styles.record} ${styles.card}`}>
        <div>
          <Link href={'/tastings/' + r.id}>{r.tea.name}</Link>
          <time dateTime={r.started_at}>{tastingDate(r.started_at, lang)}</time>
        </div>
        <div>
          <span>{[r.tea.type_name, r.tea.producer].filter(Boolean).join(' · ')}</span>
          {!!r.rating && (
            <span role="img" aria-label={t('ui.ratingOf', { value: r.rating })}>
              {'★'.repeat(r.rating)}
            </span>
          )}
        </div>
        <ChipList className={`chips ${listingStyles.chips}`}>{chips}</ChipList>
      </RecordCard>
    );
  });

  return <>{records}</>;
}
