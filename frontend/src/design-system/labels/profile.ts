import type { TFunction } from 'i18next';

import type { Intensity } from '@/shared/types/tasting';

import { intensityLabel } from '@/design-system/labels/intensity';

// Only use this for plotted picks. A chip still takes the recorded intensityLabel.
export function profileIntensity(t: TFunction, recorded?: Intensity) {
  return intensityLabel(t, recorded)?.label ?? t('profile.unset');
}

export function occurrenceLabel(
  t: TFunction,
  aroma: string,
  number?: number,
  recorded?: Intensity,
) {
  const group = number ? t('ui.infusion', { number }) : undefined;
  return [aroma, group, profileIntensity(t, recorded)].filter(Boolean).join(' · ');
}

export function cameraLabels(t: TFunction) {
  return {
    camera: t('profile.camera'),
    zoomIn: t('profile.zoomIn'),
    zoomOut: t('profile.zoomOut'),
    reset: t('profile.reset'),
    rotate: t('profile.rotate'),
    names: t('profile.names'),
    infusions: t('ui.reviewTitle'),
  };
}
