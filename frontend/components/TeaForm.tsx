import { Input, Select } from '../design-system';
import { useTranslation } from 'react-i18next';
import React from 'react';
export type Kind = { id: number; name: string };
export type Details = {
  name: string;
  type: number | string;
  producer: string;
  year: number | string | null;
};
export type Tea = Details & { id: number; type_name: string; archived_at: string | null };
export const empty: Details = { name: '', type: '', producer: '', year: '' };
export function fields({ name, type, producer, year }: Details) {
  return { name: name.trim(), type: Number(type), producer, year: year ? Number(year) : null };
}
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
  return (
    <div className="fields">
      <label>
        {t('ui.teaName')}
        <Input
          density={density}
          required
          maxLength={160}
          value={value.name}
          onChange={(e) => change({ ...value, name: e.target.value })}
        />
      </label>
      <label>
        {t('ui.teaType')}
        <Select
          density={density}
          required
          value={value.type}
          onChange={(e) => change({ ...value, type: e.target.value })}
        >
          <option value="">{t('ui.selectType')}</option>
          {types.map((k) => (
            <option key={k.id} value={k.id}>
              {k.name}
            </option>
          ))}
        </Select>
      </label>
      <label>
        {t('ui.producer')}
        <Input
          density={density}
          maxLength={160}
          value={value.producer}
          onChange={(e) => change({ ...value, producer: e.target.value })}
        />
      </label>
      <label>
        {t('ui.year')}
        <Input
          density={density}
          type="number"
          min={1}
          max={9999}
          value={value.year ?? ''}
          onChange={(e) => change({ ...value, year: e.target.value })}
        />
      </label>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
