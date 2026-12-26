import type { TFunction } from 'i18next';

import type { Intensity } from '@/shared/types/tasting';

export function strengthLabels(t: TFunction) {
  return Array.from({ length: 6 }, (_, index) => t('ui.strength' + index));
}

export function intensityLabel(t: TFunction, value?: Intensity) {
  if (value) {
    return {
      value,
      label: t('ui.intensityValue', { value, phrase: t('ui.strength' + value) }),
    };
  }
}
