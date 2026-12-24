import { useHistory } from '../../hooks/useHistory';
import TastingBin from '../TastingBin/TastingBin';
import { useRouter } from 'next/router';
import { Button } from '@/design-system';
import { useTranslation } from 'react-i18next';
import HistoryFilters from '../HistoryFilters/HistoryFilters';
import HistoryResults from '../HistoryResults/HistoryResults';
export default function Timeline({ start, owner }: { start: () => void; owner: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { query, types, data, update, pending, error, setPending, page, setPage, setRevision } =
    useHistory();
  const showPagination = !pending && !error && data && data.total > 20;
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
          <Button
            className="btn"
            disabled={page === 1}
            onClick={() => {
              setPending(true);
              setPage(page - 1);
            }}
          >
            {t('ui.previous')}
          </Button>
          {page}
          <Button
            className="btn"
            disabled={page * 20 >= data.total}
            onClick={() => {
              setPending(true);
              setPage(page + 1);
            }}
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
        onRestore={() => setRevision((n) => n + 1)}
      />
    </>
  );
}
