import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import ReviewWheel, { adapt } from './ReviewWheel';
import { Wheel } from '../models/aroma/RawAromaTree';
import { Metrics, units } from './Metadata';
import { Tea } from './TeaForm';

type Group = Metrics & { number?: number; picks: string[] };
export type Summary = {
  id: number;
  tea: Tea;
  started_at: string;
  rating: number | null;
  tracking: boolean;
};
export type Saved = Summary & { groups: Group[]; notes: string; wheel: Wheel; saved_at: string };
export type Display = Omit<Saved, 'id' | 'saved_at' | 'tea' | 'wheel'> & {
  wheel: Omit<Wheel, 'id'>;
  tea: Pick<Tea, 'name' | 'producer' | 'year' | 'type_name'>;
};

export function Result({ result }: { result: Display }) {
  const { t, i18n } = useTranslation();
  const [number, choose] = useState(0);
  const { tea, groups, wheel } = result;
  const shown = groups.filter((g) => !number || g.number === number);
  const selected = [...new Set(shown.flatMap((g) => g.picks))];
  const leaves = adapt(wheel)?.leaves() || [];
  return (
    <>
      <h1>{tea.name}</h1>
      <p>
        {[tea.type_name, tea.producer, tea.year, new Date(result.started_at).toLocaleString()]
          .filter(Boolean)
          .join(' · ')}
      </p>
      {result.rating && (
        <p aria-label={t('ui.rating') + ' ' + result.rating}>{'★'.repeat(result.rating)}</p>
      )}
      <p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{result.notes}</p>
      {result.tracking && (
        <div role="group" aria-label={t('ui.filterInfusions')}>
          {[0, ...groups.map((g) => g.number!)].map((n) => (
            <button key={n} aria-pressed={number === n} onClick={() => choose(n)}>
              {n ? t('ui.infusion', { number: n }) : t('ui.allInfusions')}
            </button>
          ))}
        </div>
      )}
      <ReviewWheel wheel={wheel} selected={selected} />
      {shown.map((g) => (
        <article key={g.number || 0}>
          {g.number && <strong>{t('ui.infusion', { number: g.number })}</strong>}
          <p>
            {leaves
              .filter((n) => g.picks.includes(n.id))
              .map((n) => n.label(i18n.language))
              .join(' · ')}
          </p>
          {Object.entries(units).map(([field, label]) => {
            const v = g[field as keyof Metrics];
            return (
              v != null && (
                <div key={field}>
                  {t(label)} {v}
                </div>
              )
            );
          })}
        </article>
      ))}
    </>
  );
}
