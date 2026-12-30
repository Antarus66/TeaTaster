import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import ProfileScene from '@/design-system/organisms/ProfileScene/ProfileScene';
import { AppearanceContext, useEditionAppearance } from '@/design-system/profile/styles/appearance';
import scene from '@/design-system/organisms/ProfileScene/ProfileScene.module.css';
import { useSquare } from '@/shared/hooks';
import { languageFor } from '@/shared/i18n/format';
import type { ProfileData, ProfileEvent, ProfileState, View } from '@/shared/types/profile';
import { editionSample } from '@stories/tasting/wheelCatalog';
import { PreviewBoundary } from '@stories/wheelCatalog/Scene';
import type { FeaturedWheel } from '@stories/LandingProportionsPrototype/lineups';
import s from '@stories/LandingProportionsPrototype/landing.module.css';

const wheelLabels = {
  citrus: 'citrus',
  shino: 'shino',
  ripple: 'ripple',
  lotus: 'lotus',
  'cloudy-mountains': 'cloudyMountains',
} as const;

const captions = {
  en: { default: 'Free · Default', premium: 'Premium' },
  ua: { default: 'Безкоштовне · Типове', premium: 'Преміум' },
  cs: { default: 'Zdarma · Výchozí', premium: 'Prémiové' },
};

type Props = {
  wheel: FeaturedWheel;
  view: View;
  selected: string[];
  data: ProfileData;
};

export function Drawing({ wheel, view, selected, data }: Props) {
  const { t, i18n } = useTranslation();
  const [{ edition, revision, tree }] = useState(() => editionSample(wheel));
  const appearance = useEditionAppearance(edition, 'review', revision);
  const { ref, size } = useSquare();
  const labels = captions[languageFor(i18n.language).key];
  const tier =
    wheel === 'citrus'
      ? labels.default
      : edition.premium
        ? labels.premium
        : t('styleGallery.included');
  const [selection, select] = useState<ProfileState['selection']>({ kind: 'all' });
  function dispatch(event: ProfileEvent) {
    if (event.type === 'select') select(event.selection);
  }
  return (
    <figure data-wheel={wheel} className={s.piece}>
      <div className={s.art} ref={ref}>
        <PreviewBoundary key={view}>
          <AppearanceContext.Provider value={appearance}>
            {view === 'wheel' ? (
              <div
                className={scene.disk}
                style={{ transform: 'scale(' + size / 1060 + ')' }}
                aria-hidden="true"
                inert
              >
                <AromaCircle
                  width={1060}
                  aromaTree={tree}
                  locked
                  projection={wheel === 'cloudy-mountains'}
                  selected={selected}
                />
              </div>
            ) : (
              <ProfileScene
                mode="review"
                data={data}
                state={{ view, selection, panel: 'table', names: false, infusions: false }}
                dispatch={dispatch}
              />
            )}
          </AppearanceContext.Provider>
        </PreviewBoundary>
      </div>
      <figcaption>
        {t('styleGallery.' + wheelLabels[wheel])}
        <small>{tier}</small>
      </figcaption>
    </figure>
  );
}
