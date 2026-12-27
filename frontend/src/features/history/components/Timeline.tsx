import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';

import { Button } from '@/design-system';

import { useHistory } from '@/features/history/hooks/useHistory';
import TastingBin from '@/features/history/components/TastingBin';
import HistoryFilters from '@/features/history/components/HistoryFilters/HistoryFilters';
import HistoryResults from '@/features/history/components/HistoryResults';

import listingStyles from '@/design-system/styles/layout/listing.module.css';

export default function Timeline({ start, owner }: { start: () => void; owner: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const history = useHistory();
  const { query, types, data, update, pending, error, refresh } = history;
  const { page, goToPage, canNext, canPrevious } = history;
  const showPagination = !pending && !error && (canNext || canPrevious);

  const clearFilters = () => update({});

  const previousPage = () => goToPage(page - 1);

  const nextPage = () => goToPage(page + 1);

  const closeTrash = () => {
    if (router.pathname === '/trash') void router.replace('/');
  };

  return (
    <>
      <HistoryFilters query={query} types={types} data={data} onApply={update} />
      <HistoryResults
        data={data}
        pending={pending}
        error={error}
        filtered={!!Object.keys(query).length}
        clear={clearFilters}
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
      <TastingBin
        owner={owner}
        initiallyOpen={router.pathname === '/trash'}
        onClose={closeTrash}
        onRestore={refresh}
      />
    </>
  );
}
