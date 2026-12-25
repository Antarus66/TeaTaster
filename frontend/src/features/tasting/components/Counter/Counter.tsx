import { useTranslation } from 'react-i18next';

import { NumberStepper } from '@/design-system';

export default function Counter({ value, set }: { value: number; set: (n: number) => void }) {
  const { t } = useTranslation();

  return (
    <NumberStepper
      value={value}
      onChange={set}
      label={t('ui.number')}
      previousLabel={t('ui.prevInfusion')}
      nextLabel={t('ui.nextInfusion')}
    />
  );
}
