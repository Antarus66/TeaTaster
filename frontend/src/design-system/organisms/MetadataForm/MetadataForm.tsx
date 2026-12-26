import { useTranslation } from 'react-i18next';
import React from 'react';

import type { Metadata } from '@/domain/tasting';

import { Rating, Select, Textarea } from '@/design-system';

import { BrewingInputs } from '@/design-system/organisms/MetadataForm/BrewingInputs';

import formsStyles from '@/design-system/styles/layout/forms.module.css';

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

  const changeRating = (rating: number | null) => change({ ...value, rating });

  const selectRating = (e: React.ChangeEvent<HTMLSelectElement>) =>
    change({ ...value, rating: Number(e.target.value) || null });

  const ratings = [1, 2, 3, 4, 5].map((n) => (
    <option key={n} value={n}>
      {'★'.repeat(n)}
    </option>
  ));

  const changeNotes = (e: React.ChangeEvent<HTMLTextAreaElement>) =>
    change({ ...value, notes: e.target.value });

  const brewingFields = keys.map((number) => (
    <BrewingInputs
      key={number}
      number={number}
      live={live}
      values={value.brewing?.[number]}
      measure={measure}
    />
  ));

  return (
    <>
      <div className={`fields ${formsStyles.fields}`}>
        {live ? (
          <div>
            <span>{t('ui.rating')}</span>
            <Rating
              density="compact"
              label={t('ui.rating')}
              unratedLabel={t('ui.unrated')}
              className={`stars ${formsStyles.stars}`}
              value={value.rating ?? null}
              onChange={changeRating}
            />
          </div>
        ) : (
          <label>
            {t('ui.rating')}
            <Select value={value.rating || ''} onChange={selectRating}>
              <option value="">{t('ui.unrated')}</option>
              {ratings}
            </Select>
          </label>
        )}
        <label>
          {t('ui.notes')}
          <Textarea
            density={live ? 'compact' : undefined}
            value={value.notes || ''}
            onChange={changeNotes}
          />
        </label>
      </div>
      {tracking}
      {brewingFields}
    </>
  );
}
