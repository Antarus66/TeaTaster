import { dianHong } from '@/design-system/profile/dianHong';
import { useKiln } from '@/design-system/wheels/designs/Shino/profile/useKiln';
import { ShinoSections } from '@/design-system/wheels/designs/Shino/profile/sections';
import { usePaintedPetals } from '@/design-system/wheels/designs/Shino/profile/painted';
import { memo, useCallback, useMemo, useRef, useLayoutEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useSampleCamera } from '@/design-system/organisms/SampleWheel/useSampleCamera';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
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

const view: ProfileState = {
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

// Keep the original illustrated face still while the shared gallery camera moves.
const Face = memo(function Face({
  wheel,
  selected,
  projected,
  onPick,
}: Pick<Props, 'wheel' | 'selected' | 'onPick'> & { projected: boolean }) {
  function choose(note: Aroma) {
    onPick?.(note.id);
  }

  return (
    <AppearanceContext.Provider value={{ style: wheel }}>
      <AromaCircle
        width={1060}
        aromaTree={tree}
        locked={!onPick}
        pickProjected={!!onPick}
        onPick={onPick ? choose : undefined}
        selected={[...selected]}
        projection={projected}
        face={wheel === 'citrus' || wheel === 'cloudy-mountains' ? wheel : undefined}
      />
    </AppearanceContext.Provider>
  );
});

export function SampleWheel({ wheel, selected, time, onPick }: Props) {
  const pick = time === 0 ? onPick : undefined;
  const { ref, size } = useSquare();
  const canvas = useRef<HTMLCanvasElement>(null);
  const disk = useRef<HTMLDivElement>(null);
  const { i18n, t } = useTranslation();
  const [unavailable, setUnavailable] = useState(false);
  const face = wheel === 'citrus' || wheel === 'cloudy-mountains' ? wheel : undefined;
  const groups = useMemo(() => sampleGroups(selected), [selected]);
  const interactive = time === stops.tower;
  const { camera, handlers } = useSampleCamera(sceneCamera(wheel, face), interactive);
  const model = useMemo(
    () =>
      sceneGeometry({
        style: wheel,
        face,
        data: { tree, groups, tracking: dianHong.tracking },
      }),
    [wheel, face, groups],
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

  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    const paper = disk.current;

    if (!size || !paper) return;

    if (!ctx) {
      setUnavailable(true);
      return;
    }

    const bounds = { width: size, height: size, top: 0, left: 0 };
    const frame = projection(
      bounds,
      bounds,
      camera,
      time,
      view,
      model.planes.at(-1)?.height ?? 0,
      0,
      wheel,
    );
    paper.style.transform = 'matrix(' + frame.matrix.join(',') + ')';
    paper.style.setProperty('--lift', String(frame.lift));
    paper.style.setProperty('--unfold', String(frame.unfold));
    paper.style.setProperty('--inner-opacity', String(Math.max(0, 1 - frame.unfold * 2)));
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    try {
      const ceramic =
        frame.lift > 0 ? kiln?.artwork(view, i18n.language, sections.current) : undefined;
      paper.style.visibility = ceramic ? 'hidden' : '';
      paint(ctx, frame, model, view, labels, [], undefined, {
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
    size,
    wheel,
    camera,
    time,
    model,
    labels,
    relief,
    failed,
    kiln,
    petals.surface,
    sections,
    i18n.language,
    shino,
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
          <div
            ref={disk}
            className={scene.disk}
            data-names={time < stops.profile}
            data-sample-picks={pick ? '' : undefined}
            aria-hidden={pick ? undefined : true}
            inert={!pick}
          >
            <ShinoSections.Provider value={sections}>
              <Face
                wheel={wheel}
                selected={selected}
                onPick={pick}
                projected={wheel === 'cloudy-mountains' || time > 0}
              />
            </ShinoSections.Provider>
          </div>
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
