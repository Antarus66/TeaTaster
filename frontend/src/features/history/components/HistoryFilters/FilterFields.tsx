import { useTranslation } from 'react-i18next';

import { FormField, Input, Select } from '@/design-system';

import {
  criteria,
  isChoice,
  isDate,
  keys,
  type filterOptions,
  type Filters,
  type Key,
} from '@/features/history/models/historyFilters';

import styles from '@/features/history/components/HistoryFilters/HistoryFilters.module.css';

const compactKeys: Key[] = ['name', 'producer', 'type', 'rating', 'start', 'end', 'aroma'];
const prompts = { type: 'allTypes', aroma: 'allWheelChoices', rating: 'allRatings' };

type Props = {
  draft: Filters;
  compact: boolean;
  invalid: boolean;
  options: ReturnType<typeof filterOptions>;
  onChange: (key: Key, value: string) => void;
};

export function FilterFields({ draft, compact, invalid, options, onChange }: Props) {
  const { t } = useTranslation();

  const fields = (compact ? compactKeys : keys).map((k) => {
    const changeField = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      onChange(k, event.target.value);
    const field = { name: k, value: draft[k] ?? '', onChange: changeField };

    const choices =
      isChoice(k) &&
      options[k].map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ));

    return (
      <FormField
        key={k}
        label={t('ui.' + criteria[k])}
        error={invalid && k === 'end' ? t('ui.invalidDates') : undefined}
        className={['name', 'producer', 'aroma'].includes(k) ? styles.wide : undefined}
      >
        {isChoice(k) ? (
          <Select {...field}>
            <option value="">{t('ui.' + prompts[k])}</option>
            {choices}
          </Select>
        ) : (
          <Input {...field} type={isDate(k) ? 'date' : 'text'} />
        )}
      </FormField>
    );
  });

  return <div className={styles.grid}>{fields}</div>;
}
