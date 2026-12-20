import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Popover from '@mui/material/Popover';
import type { Kind } from './TeaForm';
import type { TimelineData } from './Timeline';
const criteria = {
  name: 'teaName',
  producer: 'producer',
  type: 'type',
  aroma: 'aroma',
  start: 'from',
  end: 'through',
  rating: 'rating',
};
type Key = keyof typeof criteria;
export type Filters = Partial<Record<Key, string>>;
export default function HistoryFilters({
  query,
  types,
  data,
  onApply,
}: {
  query: Filters;
  types: Kind[];
  data?: TimelineData;
  onApply: (q: Filters) => void;
}) {
  const { t, i18n } = useTranslation();
  const [anchor, open] = useState<HTMLElement | null>(null),
    [key, choose] = useState<Key>('name'),
    [value, edit] = useState('');
  const lang = i18n.language === 'ua' ? 'ua' : 'en';
  const format = new Intl.DateTimeFormat(lang === 'ua' ? 'uk-UA' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const options: Partial<Record<Key, [string, string][]>> = {
    type: types.map((o) => [String(o.id), o.name]),
    rating: [1, 2, 3, 4, 5].map((n) => [String(n), String(n)]),
    aroma: data?.aromas.map((a) => [a.id, a[lang]]) || [],
  };
  const label = (k: Key) => t('ui.' + criteria[k]);
  const date = (k: Key) => k === 'start' || k === 'end';
  const keys = Object.keys(query) as Key[];
  function select(k: Key) {
    choose(k);
    edit(query[k] || '');
  }
  function update(q: Filters) {
    open(null);
    onApply(q);
  }
  return (
    <>
      <div className="filters">
        <button
          className="btn"
          onClick={(e) => {
            select('name');
            open(e.currentTarget);
          }}
        >
          {t('ui.filters')}
        </button>
        <div>
          {keys.map((k) => (
            <span className="pill" key={k}>
              {label(k)} ·{' '}
              {date(k)
                ? format.format(new Date(query[k] + 'T12:00'))
                : options[k]?.find(([id]) => id === query[k])?.[1] || query[k]}
              <button
                aria-label={t('ui.remove', { label: label(k) })}
                onClick={() => {
                  const q = { ...query };
                  delete q[k];
                  update(q);
                }}
              >
                ×
              </button>
            </span>
          ))}
        </div>
        {!!keys.length && (
          <button className="quiet" onClick={() => update({})}>
            {t('ui.clearAll')}
          </button>
        )}
      </div>
      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={() => open(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <form
          className="filterForm"
          onSubmit={(e) => {
            e.preventDefault();
            if (value.trim()) update({ ...query, [key]: value.trim() });
          }}
        >
          <label>
            {t('ui.criterion')}
            <select value={key} onChange={(e) => select(e.target.value as Key)}>
              {(Object.keys(criteria) as Key[]).map((k) => (
                <option key={k} value={k}>
                  {label(k)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {label(key)}
            {options[key] ? (
              <select required value={value} onChange={(e) => edit(e.target.value)}>
                <option value="">—</option>
                {options[key].map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                required
                type={date(key) ? 'date' : 'text'}
                value={value}
                onChange={(e) => edit(e.target.value)}
              />
            )}
          </label>
          <div className="actions">
            <button className="btn primary">{t('ui.applyFilter')}</button>
            <button type="button" className="btn" onClick={() => open(null)}>
              {t('ui.cancel')}
            </button>
          </div>
        </form>
      </Popover>
    </>
  );
}
