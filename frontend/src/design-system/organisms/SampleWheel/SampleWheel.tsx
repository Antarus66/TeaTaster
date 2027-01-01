import { dianHong } from '@/design-system/profile/dianHong';
import { useKiln } from '@/design-system/wheels/designs/Shino/profile/useKiln';
import { ShinoSections } from '@/design-system/wheels/designs/Shino/profile/sections';
import { usePaintedPetals } from '@/design-system/wheels/designs/Shino/profile/painted';
import { useCallback, useMemo, useRef, useLayoutEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useSampleCamera } from '@/design-system/organisms/SampleWheel/useSampleCamera';
import { ProfileDisk } from '@/design-system/wheels/rendering/ProfileDisk';
import { flowingTree as tree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { paint } from '@/design-system/profile/projection/paint';
import { clamp, projection, stops } from '@/design-system/profile/projection/projection';
import { useMistModule } from '@/design-system/wheels/designs/CloudyMountains/profile/useMistModule';
import { sceneCamera, sceneGeometry, sceneLabels } from '@/design-system/wheels/rendering/scene';
import { useSquare } from '@/shared/hooks';
import type { Aroma } from '@/shared/models/wheel';
import type { ProfileState } from '@/shared/types/profile';
import scene from '@/design-system/organisms/ProfileScene/ProfileScene.module.css';
import s from '@/design-system/organisms/SampleWheel/SampleWheel.module.css';

export const sampleWheels = ['citrus', 'shino', 'ripple'] as const;
export type SampleDesign = (typeof sampleWheels)[number] | 'cloudy-mountains';
export const sampleNotes = ['dark-honey', 'malt', 'sample-6-4'].flatMap((id) =>
  tree.leaves().filter((leaf) => leaf.id === id),
);
const initialPicks = new Set(dianHong.groups.flatMap((group) => group.picks));
export const sampleSelection = [...initialPicks];

export function sampleGroups(selected: readonly string[]) {
  const picks = new Set(selected);
  const added = selected.filter((id) => !initialPicks.has(id));
  return dianHong.groups.map((group, index) => ({
    ...group,
    picks: [...group.picks.filter((id) => picks.has(id)), ...(index === 0 ? added : [])],
    intensities: Object.fromEntries(
      Object.entries(group.intensities ?? {}).filter(([id]) => picks.has(id)),
    ),
    fields: [],
  }));
}

// Give each drawing a rest on either side of its scroll position.
export function sampleProjectionTime(position: number) {
  const plan = clamp((position - 0.05) / 0.7);
  const lift = clamp((position - 1.2) / 0.7);
  return plan * stops.profile + lift * (stops.tower - stops.profile);
}

const overview: ProfileState = {
  view: 'profile',
  panel: 'table',
  selection: { kind: 'all' },
  names: false,
  infusions: false,
};

type Props = {
  wheel: SampleDesign;
  selected: readonly string[];
  time: number;
  onPick?: (id: string) => void;
};

export function SampleWheel({ wheel, selected, time, onPick }: Props) {
  const pick = time === 0 ? onPick : undefined;
  const { ref, size } = useSquare();
  const canvas = useRef<HTMLCanvasElement>(null);
  const { i18n, t } = useTranslation();
  const [unavailable, setUnavailable] = useState(false);
  const face = wheel === 'citrus' || wheel === 'cloudy-mountains' ? wheel : undefined;
  const appearance = useMemo(() => ({ style: wheel, face }), [wheel, face]);
  const data = useMemo(
    () => ({ tree, groups: sampleGroups(selected), tracking: dianHong.tracking }),
    [selected],
  );
  const selectedAromas = useMemo(() => [...selected], [selected]);
  const interactive = time === stops.tower;
  const { camera, handlers } = useSampleCamera(sceneCamera(wheel, face), interactive);
  const model = useMemo(
    () =>
      sceneGeometry({
        style: wheel,
        face,
        data,
      }),
    [wheel, face, data],
  );
  const observations = model.planes.flatMap((plane) => plane.points).length;
  const labels = useMemo(
    () => sceneLabels(model, i18n.language, wheel),
    [model, i18n.language, wheel],
  );
  const failed = useCallback(() => setUnavailable(true), []);
  const lifted = wheel === 'cloudy-mountains' && time > stops.profile && !unavailable;
  const shino = wheel === 'shino' && !unavailable;
  const { kiln, sections } = useKiln(shino && time > stops.profile ? model : undefined, failed);
  const petals = usePaintedPetals(shino && time > 0);
  const create = useMistModule(lifted, failed);
  const relief = useMemo(
    () => (lifted ? create?.(model, labels, failed) : undefined),
    [model, labels, lifted, create, failed],
  );
  useLayoutEffect(() => relief?.dispose, [relief]);

  const names = time <= stops.profile;
  const state = useMemo(() => ({ ...overview, names }), [names]);
  const lastHeight = model.planes.at(-1)?.height ?? 0;
  const frame = useMemo(() => {
    const bounds = { width: size, height: size, top: 0, left: 0 };
    return projection(bounds, bounds, camera, time, state, lastHeight, 0, wheel);
  }, [size, camera, time, state, lastHeight, wheel]);

  const choose = useCallback((note: Aroma) => pick?.(note.id), [pick]);

  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    const artwork = ref.current;

    if (!size || !artwork || unavailable) return;

    if (!ctx) {
      setUnavailable(true);
      return;
    }

    ctx.setTransform(2, 0, 0, 2, 0, 0);
    try {
      const ceramic =
        frame.lift > 0 ? kiln?.artwork(state, i18n.language, sections.current) : undefined;

      if (ceramic) artwork.dataset.surface = 'kiln-freckles';
      else if (petals.ready) artwork.dataset.surface = 'painted-petals';
      else delete artwork.dataset.surface;

      paint(ctx, frame, model, state, labels, [], undefined, {
        style: wheel,
        surface: ceramic ?? petals.surface,
        preview: true,
        relief,
      });
    } catch (error) {
      if (!relief && !shino) throw error;

      queueMicrotask(failed);
    }
  }, [
    ref,
    size,
    unavailable,
    frame,
    kiln,
    state,
    i18n.language,
    sections,
    petals.ready,
    petals.surface,
    model,
    labels,
    wheel,
    relief,
    shino,
    failed,
  ]);

  return (
    <div
      ref={ref}
      className={s.art + ' ' + scene.stage}
      data-ready={time === stops.profile ? '2d' : undefined}
      data-wheel={wheel}
    >
      {unavailable && <p role="status">{t('ui.wheelMissing')}</p>}
      {!unavailable && size > 0 && (
        <>
          <AppearanceContext.Provider value={appearance}>
            <ShinoSections.Provider value={sections}>
              <ProfileDisk
                data={data}
                frame={frame}
                names={names}
                selected={selectedAromas}
                projected={wheel === 'cloudy-mountains' || time > 0}
                onPick={pick ? choose : undefined}
              />
            </ShinoSections.Provider>
          </AppearanceContext.Provider>
          <canvas
            {...handlers}
            tabIndex={interactive ? 0 : undefined}
            role={interactive ? 'img' : undefined}
            aria-hidden={!interactive}
            aria-label={
              interactive
                ? t('styleGallery.' + (wheel === 'cloudy-mountains' ? 'cloudyMountains' : wheel)) +
                  ' · ' +
                  t('profile.rotate')
                : undefined
            }
            ref={canvas}
            width={size * 2}
            height={size * 2}
            data-infusions={model.planes.length}
            data-points={observations}
          />
        </>
      )}
    </div>
  );
}
