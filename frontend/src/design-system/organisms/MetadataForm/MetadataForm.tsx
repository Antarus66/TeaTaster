import { useTranslation } from 'react-i18next';
import React from 'react';

import type { Metadata } from '@/shared/types/tasting';

import { Rating, Select, Textarea } from '@/design-system';

import { BrewingInputs } from '@/design-system/organisms/MetadataForm/BrewingInputs';

import formsStyles from '@/design-system/styles/layout/forms.module.css';

type MetadataFormProps = {
  live?: boolean;
  tracking?: React.ReactNode;
  value: Metadata;
  keys: number[];
  change: (v: Metadata) => void;
};

type RatingFieldProps = {
  live: boolean;
  value: Metadata['rating'];
  onChange: (rating: number | null) => void;
};

function RatingField({ live, value, onChange }: RatingFieldProps) {
  const { t } = useTranslation();

  const selectRating = (e: React.ChangeEvent<HTMLSelectElement>) =>
    onChange(Number(e.target.value) || null);

  const ratings = [1, 2, 3, 4, 5].map((n) => (
    <option key={n} value={n}>
      {'★'.repeat(n)}
    </option>
  ));

  return live ? (
    <div>
      <span>{t('ui.rating')}</span>
      <Rating
        density="compact"
        label={t('ui.rating')}
        unratedLabel={t('ui.unrated')}
        className={`stars ${formsStyles.stars}`}
        value={value ?? null}
        onChange={onChange}
      />
    </div>
  ) : (
    <label>
      {t('ui.rating')}
      <Select value={value || ''} onChange={selectRating}>
        <option value="">{t('ui.unrated')}</option>
        {ratings}
      </Select>
    </label>
  );
}

export function MetadataForm({ live = false, tracking, value, keys, change }: MetadataFormProps) {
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
        <RatingField live={live} value={value.rating} onChange={changeRating} />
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
