import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';

import { Button } from '@/design-system';

import { useHistory } from '@/features/history/hooks/useHistory';
import TastingBin from '@/features/history/components/TastingBin';
import HistoryFilters from '@/features/history/components/HistoryFilters/HistoryFilters';
import HistoryResults from '@/features/history/components/HistoryResults';

// The history endpoint returns twenty summaries per page.
const pageSize = 20;

export default function Timeline({ start, owner }: { start: () => void; owner: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { query, types, data, update, pending, error, page, goToPage, refresh } = useHistory();
  const showPagination = !pending && !error && data && data.total > pageSize;

  return (
    <>
      <HistoryFilters query={query} types={types} data={data} onApply={update} />
      <HistoryResults
        data={data}
        pending={pending}
        error={error}
        filtered={!!Object.keys(query).length}
        clear={() => update({})}
        start={start}
      />
      {showPagination && (
        <div className="actions">
          <Button className="btn" disabled={page === 1} onClick={() => goToPage(page - 1)}>
            {t('ui.previous')}
          </Button>
          {page}
          <Button
            className="btn"
            disabled={page * pageSize >= data.total}
            onClick={() => goToPage(page + 1)}
          >
            {t('ui.next')}
          </Button>
        </div>
      )}
      <TastingBin
        owner={owner}
        initiallyOpen={router.pathname === '/trash'}
        onClose={() => {
          if (router.pathname === '/trash') void router.replace('/');
        }}
        onRestore={refresh}
      />
    </>
  );
}
