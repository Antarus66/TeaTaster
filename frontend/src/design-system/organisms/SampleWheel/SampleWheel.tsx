import { memo, useMemo, useRef, useLayoutEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import {
  flowingTree as tree,
  infusions,
} from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { paint } from '@/design-system/profile/projection/paint';
import { clamp, projection, stops } from '@/design-system/profile/projection/projection';
import { createRelief } from '@/design-system/wheels/designs/CloudyMountains/profile/volume/render';
import { sceneCamera, sceneGeometry, sceneLabels } from '@/design-system/wheels/rendering/scene';
import { useSquare } from '@/shared/hooks';
import type { Aroma } from '@/shared/models/wheel';
import type { ProfileState } from '@/shared/types/profile';
import scene from '@/design-system/organisms/ProfileScene/ProfileScene.module.css';
import s from '@/design-system/organisms/SampleWheel/SampleWheel.module.css';

export const sampleWheels = ['ripple', 'citrus', 'cloudy-mountains'] as const;
export type SampleDesign = (typeof sampleWheels)[number];
export const sampleNotes = ['jasmine', 'pear', 'light-honey'].flatMap((id) =>
  tree.leaves().filter((leaf) => leaf.id === id),
);
const initialPicks = new Set(infusions.flatMap((group) => group.picks));
export const sampleSelection = [...initialPicks];

export function sampleGroups(selected: readonly string[]) {
  const picks = new Set(selected);
  const added = selected.filter((id) => !initialPicks.has(id));
  return infusions.map((group, index) => ({
    ...group,
    picks: [...group.picks.filter((id) => picks.has(id)), ...(index === 0 ? added : [])],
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
  radians: number;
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
        face={wheel === 'ripple' ? undefined : wheel}
      />
    </AppearanceContext.Provider>
  );
});

export function SampleWheel({ wheel, selected, time, radians, onPick }: Props) {
  const pick = time === 0 ? onPick : undefined;
  const { ref, size } = useSquare();
  const canvas = useRef<HTMLCanvasElement>(null);
  const disk = useRef<HTMLDivElement>(null);
  const { i18n, t } = useTranslation();
  const [unavailable, setUnavailable] = useState(false);
  const face = wheel === 'ripple' ? undefined : wheel;
  const model = useMemo(
    () =>
      sceneGeometry({
        style: wheel,
        face,
        data: { tree, groups: sampleGroups(selected), tracking: true },
      }),
    [wheel, face, selected],
  );
  const labels = useMemo(
    () => sceneLabels(model, i18n.language, wheel),
    [model, i18n.language, wheel],
  );
  const relief = useMemo(
    () => (wheel === 'cloudy-mountains' ? createRelief(model, labels, view.selection) : undefined),
    [model, labels, wheel],
  );

  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    const paper = disk.current;

    if (!size || !paper) return;

    if (!ctx) {
      setUnavailable(true);
      return;
    }

    const bounds = { width: size, height: size, top: 0, left: 0 };
    const camera = sceneCamera(wheel, face);
    const frame = projection(
      bounds,
      bounds,
      { ...camera, azimuth: camera.azimuth - radians },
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
    function draw(draft: boolean) {
      if (!ctx) return;

      paint(ctx, frame, model, view, labels, [], undefined, {
        style: wheel,
        preview: true,
        relief,
        draft,
      });
    }

    // Reuse the gallery's moving cloud surface until scrolling settles.
    const turning = !!relief && radians > 0;
    draw(time < stops.tower || turning);

    if (!turning) return;

    const timer = window.setTimeout(() => draw(false), 120);
    return () => window.clearTimeout(timer);
  }, [size, wheel, face, time, radians, model, labels, relief]);

  return (
    <div ref={ref} className={s.art} data-wheel={wheel}>
      {unavailable && <p role="status">{t('ui.wheelMissing')}</p>}
      {!unavailable && size > 0 && (
        <>
          <div
            ref={disk}
            className={scene.disk}
            data-names="true"
            data-sample-picks={pick ? '' : undefined}
            aria-hidden={pick ? undefined : true}
            inert={!pick}
          >
            <Face
              wheel={wheel}
              selected={selected}
              projected={wheel !== 'citrus' || time > 0}
              onPick={pick}
            />
          </div>
          <canvas aria-hidden="true" ref={canvas} width={size * 2} height={size * 2} />
        </>
      )}
    </div>
  );
}
