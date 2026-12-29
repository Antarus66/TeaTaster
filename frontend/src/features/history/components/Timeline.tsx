import { useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';

import { Button } from '@/design-system';

import { useCalendarHistory } from '@/features/history/hooks/useCalendarHistory';
import type { Filters } from '@/features/history/models/historyFilters';
import { SelectedDay } from '@/features/history/components/SelectedDay';
import { TastingCalendar } from '@/features/history/components/TastingCalendar/TastingCalendar';
import styles from '@/features/history/components/history.module.css';
import TastingBin from '@/features/history/components/TastingBin';
import HistoryFilters from '@/features/history/components/HistoryFilters/HistoryFilters';
import HistoryResults from '@/features/history/components/HistoryResults';

import listingStyles from '@/design-system/styles/layout/listing.module.css';

type Props = { start: () => void; owner: string; initialFilters?: Filters; today?: string };
type History = ReturnType<typeof useCalendarHistory>;

function useRevealDay(selected: string | undefined, pending: boolean, error: boolean) {
  const records = useRef<HTMLDivElement>(null);
  const revealed = useRef<string>(undefined);
  useEffect(() => {
    if (!selected) {
      revealed.current = undefined;
      return;
    }

    if (pending || error || revealed.current === selected) return;

    revealed.current = selected;

    if (window.matchMedia?.('(max-width: 959px)').matches) {
      records.current?.querySelector('article')?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [selected, pending, error]);
  return records;
}

function Records({ history, start }: { history: History; start: () => void }) {
  const { t } = useTranslation();
  const { query, data, update, pending, error, calendar } = history;
  const records = useRevealDay(calendar.selected, pending, error);
  const { page, goToPage, canNext, canPrevious } = history;
  const showPagination = !pending && !error && (canNext || canPrevious);

  const clearFilters = () => update({});

  const previousPage = () => goToPage(page - 1);

  const nextPage = () => goToPage(page + 1);

  return (
    <div className={styles.records} ref={records}>
      <SelectedDay calendar={calendar} total={pending || error ? undefined : data?.total} />
      <HistoryResults
        data={data}
        pending={pending}
        error={error}
        filtered={!!Object.keys(query).length || !!calendar.selected}
        clear={clearFilters}
        retry={history.retryPage}
        start={start}
      />
      {showPagination && (
        <div className={`actions ${listingStyles.actions}`}>
          <Button className="btn" disabled={!canPrevious} onClick={previousPage}>
            {t('ui.previous')}
          </Button>
          {page}
          <Button className="btn" disabled={!canNext} onClick={nextPage}>
            {t('ui.next')}
          </Button>
        </div>
      )}
    </div>
  );
}

export default function Timeline({ start, owner, initialFilters, today }: Props) {
  const router = useRouter();
  const history = useCalendarHistory(owner, initialFilters, today);
  const { query, types, data, update, refresh, calendar } = history;
  const closeTrash = () => {
    if (router.pathname === '/trash') void router.replace('/');
  };
  return (
    <>
      <HistoryFilters query={query} types={types} data={data} onApply={update} />
      <div className={styles.content}>
        <TastingCalendar calendar={calendar} />
        <Records history={history} start={start} />
      </div>
      <TastingBin
        owner={owner}
        initiallyOpen={router.pathname === '/trash'}
        onClose={closeTrash}
        onRestore={refresh}
      />
    </>
  );
}
