import { useTranslation } from 'react-i18next';
import React from 'react';

import type { Details, Kind } from '@/shared/types/tea';

import { Input, Select } from '@/design-system';

import formsStyles from '@/design-system/styles/layout/forms.module.css';

export function TeaForm({
  value,
  types,
  change,
  error,
  density,
}: {
  value: Details;
  types: Kind[];
  change: (v: Details) => void;
  error?: string;
  density?: 'compact';
}) {
  const { t } = useTranslation();

  const changeName = (e: React.ChangeEvent<HTMLInputElement>) =>
    change({ ...value, name: e.target.value });

  const changeType = (e: React.ChangeEvent<HTMLSelectElement>) =>
    change({ ...value, type: e.target.value });

  const options = types.map((k) => (
    <option key={k.id} value={k.id}>
      {k.name}
    </option>
  ));

  const changeProducer = (e: React.ChangeEvent<HTMLInputElement>) =>
    change({ ...value, producer: e.target.value });

  const changeYear = (e: React.ChangeEvent<HTMLInputElement>) =>
    change({ ...value, year: e.target.value });

  return (
    <div className={`fields ${formsStyles.fields}`}>
      <label>
        {t('ui.teaName')}
        <Input
          density={density}
          required
          maxLength={160}
          value={value.name}
          onChange={changeName}
        />
      </label>
      <label>
        {t('ui.teaType')}
        <Select density={density} required value={value.type} onChange={changeType}>
          <option value="">{t('ui.selectType')}</option>
          {options}
        </Select>
      </label>
      <label>
        {t('ui.producer')}
        <Input density={density} maxLength={160} value={value.producer} onChange={changeProducer} />
      </label>
      <label>
        {t('ui.year')}
        <Input
          density={density}
          type="number"
          min={1}
          max={9999}
          value={value.year ?? ''}
          onChange={changeYear}
        />
      </label>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
