import { useTranslation } from 'react-i18next';
import React from 'react';
import { fields, empty } from './TeaForm';
import type { Draft } from '../models/drafts';

export const units = {
  temperature: 'ui.temperature',
  volume: 'ui.volume',
  weight: 'ui.weight',
  seconds: 'ui.seconds',
};
export type Metrics = Partial<Record<keyof typeof units, string | number | null>>;
export type Metadata = {
  notes?: string;
  rating?: number | null;
  brewing?: Record<number, Metrics>;
};
export function numbers(d: Draft) {
  return d.tracking ? [...new Set(Object.values(d.picks).flat())].sort((a, b) => a - b) : [0];
}
export function parameters(value: Metadata, keys: number[]) {
  return {
    notes: value.notes || '',
    rating: value.rating || null,
    groups: keys.map((key) => ({
      ...(key ? { number: key } : {}),
      ...Object.fromEntries(
        Object.keys(units).map((name) => {
          const v = value.brewing?.[key]?.[name as keyof Metrics];
          return [name, v == null || v === '' ? null : Number(v)];
        }),
      ),
    })),
  };
}
export function submission(d: Draft) {
  if (d.tracking && Object.values(d.picks).some((nums) => !nums.length))
    throw Error('Missing assignments');
  const data = parameters(d, numbers(d));
  return {
    ...data,
    draft_id: d.id,
    started_at: d.started,
    wheel: d.wheel.id,
    tracking: d.tracking,
    ...(d.tea ? { tea: d.tea } : { inline: fields(d.inline || empty) }),
    groups: data.groups.map((g) => ({
      ...g,
      picks: Object.keys(d.picks).filter((id) => !g.number || d.picks[id].includes(g.number)),
    })),
  };
}
export function MetadataForm({
  live = false,
  value,
  keys,
  change,
}: {
  live?: boolean;
  value: Metadata;
  keys: number[];
  change: (v: Metadata) => void;
}) {
  const { t } = useTranslation();
  return (
    <>
      <div className="fields">
        {live ? (
          <div role="group" aria-label={t('ui.rating')}>
            <span>{t('ui.rating')}</span>
            <div className="stars">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  type="button"
                  className="btn square"
                  key={n}
                  aria-label={t('ui.rating') + ' ' + n}
                  aria-pressed={value.rating === n}
                  onClick={() => change({ ...value, rating: n === value.rating ? null : n })}
                >
                  {n <= (value.rating || 0) ? '★' : '☆'}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <label>
            {t('ui.rating')}
            <select
              value={value.rating || ''}
              onChange={(e) => change({ ...value, rating: Number(e.target.value) || null })}
            >
              <option value="">{t('ui.unrated')}</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {'★'.repeat(n)}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          {t('ui.notes')}
          <textarea
            value={value.notes || ''}
            onChange={(e) => change({ ...value, notes: e.target.value })}
          />
        </label>
      </div>
      {keys.map((k) => (
        <fieldset key={k}>
          <legend>
            {live && k ? t('ui.brewing') + ' · ' : ''}
            {k ? t('ui.infusion', { number: k }) : t('ui.brewing')}
          </legend>
          <div className="fields">
            {Object.entries(units).map(([field, label]) => (
              <label key={field}>
                {t(label)}
                <input
                  type="number"
                  step="any"
                  min="0.000001"
                  value={value.brewing?.[k]?.[field as keyof Metrics] ?? ''}
                  onChange={(e) =>
                    change({
                      ...value,
                      brewing: {
                        ...value.brewing,
                        [k]: { ...value.brewing?.[k], [field]: e.target.value },
                      },
                    })
                  }
                />
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </>
  );
}
