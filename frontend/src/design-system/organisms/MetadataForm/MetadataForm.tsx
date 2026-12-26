import { useTranslation } from 'react-i18next';
import React from 'react';

import { units, type Metadata, type Metrics } from '@/domain/tasting';

import { BrewingFields, Input, Rating, Select, Textarea } from '@/design-system';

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
