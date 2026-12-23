import { BrewingFields, Input, Select, Textarea, Rating } from '../design-system';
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
    groups: data.groups.map((g) => {
      const picks = Object.keys(d.picks).filter(
        (id) => !g.number || d.picks[id].includes(g.number),
      );
      const values = d.intensities?.[g.number ?? 0];
      const strengths = picks.flatMap((id) => (values?.[id] ? [[id, values[id]] as const] : []));
      return {
        ...g,
        picks,
        ...(strengths.length ? { intensities: Object.fromEntries(strengths) } : {}),
      };
    }),
  };
}
export function MetadataForm({
  live = false,
  tracking,
  value,
  keys,
  change,
}: {
  live?: boolean;
  tracking?: React.ReactNode;
  value: Metadata;
  keys: number[];
  change: (v: Metadata) => void;
}) {
  const { t } = useTranslation();
  function measure(k: number, field: string, reading: string) {
    change({
      ...value,
      brewing: {
        ...value.brewing,
        [k]: { ...value.brewing?.[k], [field]: reading },
      },
    });
  }
  return (
    <>
      <div className="fields">
        {live ? (
          <div>
            <span>{t('ui.rating')}</span>
            <Rating
              density="compact"
              label={t('ui.rating')}
              unratedLabel={t('ui.unrated')}
              className="stars"
              value={value.rating ?? null}
              onChange={(rating) => change({ ...value, rating })}
            />
          </div>
        ) : (
          <label>
            {t('ui.rating')}
            <Select
              value={value.rating || ''}
              onChange={(e) => change({ ...value, rating: Number(e.target.value) || null })}
            >
              <option value="">{t('ui.unrated')}</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {'★'.repeat(n)}
                </option>
              ))}
            </Select>
          </label>
        )}
        <label>
          {t('ui.notes')}
          <Textarea
            density={live ? 'compact' : undefined}
            value={value.notes || ''}
            onChange={(e) => change({ ...value, notes: e.target.value })}
          />
        </label>
      </div>
      {tracking}
      {keys.map((k) =>
        live ? (
          <BrewingFields
            key={k}
            inline
            min={0.000001}
            title={k ? t('ui.brewing') + ' · ' + t('ui.infusion', { number: k }) : t('ui.brewing')}
            fields={Object.entries(units).map(([key, label]) => ({
              key,
              label: t(label),
              unit: '',
              value: value.brewing?.[k]?.[key as keyof Metrics] ?? '',
            }))}
            onChange={(field, reading) => measure(k, field, reading)}
          />
        ) : (
          <fieldset key={k}>
            <legend>{k ? t('ui.infusion', { number: k }) : t('ui.brewing')}</legend>
            <div className="fields">
              {Object.entries(units).map(([field, label]) => (
                <label key={field}>
                  {t(label)}
                  <Input
                    type="number"
                    step="any"
                    min="0.000001"
                    value={value.brewing?.[k]?.[field as keyof Metrics] ?? ''}
                    onChange={(e) => measure(k, field, e.target.value)}
                  />
                </label>
              ))}
            </div>
          </fieldset>
        ),
      )}
    </>
  );
}
