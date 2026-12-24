import TastingBin from './TastingBin';
import { useRouter } from 'next/router';
import { Button } from '../design-system';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import HistoryFilters, { type Filters } from './HistoryFilters';
import HistoryResults from './HistoryResults';
import { api } from '@/shared/http';
import { Kind } from '@/domain/tea';
import { Summary } from '@/domain/tasting';
type Choice = { id: string; en: string; ua: string };
export type TimelineData = {
  total: number;
  aromas: Choice[];
  results: (Summary & { choices: (Choice & { color: string })[] })[];
};
export default function Timeline({ start }: { start: () => void }) {
  const { t } = useTranslation();
  const router = useRouter();
  const [revision, refresh] = useState(0);
  const [pending, wait] = useState(true);
  const [query, apply] = useState<Filters>({}),
    [page, go] = useState(1),
    [types, list] = useState<Kind[]>([]),
    [data, set] = useState<TimelineData>(),
    [error, warn] = useState(false);
  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      ...query,
      page: String(page),
      zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
    // Skip a superseded effect before dispatching its requests (including Strict Mode remounts).
    queueMicrotask(() => {
      if (!active) return;
      Promise.all([api<TimelineData>('tastings/?' + params), api<Kind[]>('tea-types/')])
        .then(([rows, kinds]) => {
          if (active) {
            set(rows);
            list(kinds);
            warn(false);
            wait(false);
          }
        })
        .catch(() => {
          if (active) {
            warn(true);
            wait(false);
          }
        });
    });
    return () => {
      active = false;
    };
  }, [page, query, revision]);
  function update(q: Filters) {
    apply(q);
    go(1);
    wait(true);
  }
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
      {!pending && !error && data && data.total > 20 && (
        <div className="actions">
          <Button
            className="btn"
            disabled={page === 1}
            onClick={() => {
              wait(true);
              go(page - 1);
            }}
          >
            {t('ui.previous')}
          </Button>
          {page}
          <Button
            className="btn"
            disabled={page * 20 >= data.total}
            onClick={() => {
              wait(true);
              go(page + 1);
            }}
          >
            {t('ui.next')}
          </Button>
        </div>
      )}
      <TastingBin
        initiallyOpen={router.pathname === '/trash'}
        onClose={() => {
          if (router.pathname === '/trash') void router.replace('/');
        }}
        onRestore={() => refresh((n) => n + 1)}
      />
    </>
  );
}
