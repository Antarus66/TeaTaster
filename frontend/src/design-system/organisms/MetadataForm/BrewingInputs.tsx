import { useTranslation } from 'react-i18next';

import { BrewingFields, Input } from '@/design-system';
import { units } from '@/shared/constants/tasting';
import type { Metrics } from '@/shared/types/tasting';

import formsStyles from '@/design-system/styles/layout/forms.module.css';

type Props = {
  number: number;
  live: boolean;
  values?: Metrics;
  measure: (number: number, field: string, value: string) => void;
};

export function BrewingInputs({ number, live, values, measure }: Props) {
  const { t } = useTranslation();
  const infusion = number ? t('ui.infusion', { number }) : '';
  const metrics = Object.entries(units).map(([key, label]) => ({
    key,
    label: t(label),
    unit: '',
    value: values?.[key as keyof Metrics] ?? '',
  }));

  const changeMetric = (field: string, reading: string) => measure(number, field, reading);

  if (live) {
    const title = number ? t('ui.brewing') + ' · ' + infusion : t('ui.brewing');

    return (
      <BrewingFields inline min={0.000001} title={title} fields={metrics} onChange={changeMetric} />
    );
  }

  const inputs = metrics.map(({ key, label, value }) => {
    const changeReading = (event: React.ChangeEvent<HTMLInputElement>) =>
      changeMetric(key, event.target.value);

    return (
      <label key={key}>
        {label}
        <Input type="number" step="any" min="0.000001" value={value} onChange={changeReading} />
      </label>
    );
  });

  return (
    <fieldset>
      <legend>{infusion || t('ui.brewing')}</legend>
      <div className={`fields ${formsStyles.fields}`}>{inputs}</div>
    </fieldset>
  );
}
