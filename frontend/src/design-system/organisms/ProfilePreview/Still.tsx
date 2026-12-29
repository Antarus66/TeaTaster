import { useLotusPaper } from '@/design-system/wheels/designs/LotusFolio/profile/fibre';
import { useTranslation } from 'react-i18next';
import { useLayoutEffect, useRef } from 'react';

import type { ProfileData, ProfileState } from '@/shared/types/profile';
import { ProfileDisk } from '@/design-system/wheels/rendering/ProfileDisk';
import {
  prepareCanvas,
  useStageBounds,
  useStageModel,
} from '@/design-system/organisms/ProfileScene/useStage';
import { projection, stops } from '@/design-system/profile/projection/projection';
import { paint } from '@/design-system/profile/projection/paint';
import { useAppearance } from '@/design-system/profile/styles/appearance';
import { sceneCamera } from '@/design-system/wheels/rendering/scene';
import { glazeData } from '@/design-system/wheels/designs/GlazedCup/profile/contract';
import { usePaintedPetals } from '@/design-system/wheels/designs/Shino/profile/painted';

import scene from '@/design-system/organisms/ProfileScene/ProfileScene.module.css';
import s from '@/design-system/organisms/ProfilePreview/ProfilePreview.module.css';

export const overview: ProfileState = {
  view: 'profile',
  panel: 'table',
  selection: { kind: 'all' },
  names: false,
  infusions: false,
};

// Only the resting overhead layer. No camera, pointer, motion or tower hooks.
export function Still({ data, failed }: { data: ProfileData; failed: () => void }) {
  const { style, face } = useAppearance();
  const canvas = useRef<HTMLCanvasElement>(null);
  const bounds = useStageBounds(canvas, failed);
  const { t } = useTranslation();
  const { model, labels, selected, empty } = useStageModel(data, overview, 'review', face);
  const { surface, ready } = usePaintedPetals(style === 'shino');
  const paperTile = useLotusPaper(style === 'lotus');
  const flowing = face === 'flowing';
  const frame =
    bounds &&
    projection(
      bounds,
      undefined,
      sceneCamera(style, face),
      stops.profile,
      overview,
      model.planes.at(-1)?.height ?? 55,
      data.tracking ? model.planes.length : 0,
      style,
      flowing,
    );

  useLayoutEffect(() => {
    const target = canvas.current;

    if (!target || !frame?.width || !frame.height) return;

    try {
      const ctx = prepareCanvas(target, frame);

      if (!ctx) return failed();

      const glaze = flowing ? glazeData(model, overview.selection) : undefined;
      const marks = paint(ctx, frame, model, overview, labels, [], undefined, {
        style,
        glaze,
        surface,
        paperTile,
      });
      target.dataset.points = String(marks.length);
    } catch {
      failed();
    }
  });

  return (
    <div
      className={s.still}
      inert
      aria-hidden="true"
      data-surface={paperTile ? 'veined-paper' : ready ? 'painted-petals' : undefined}
    >
      {frame && <ProfileDisk data={data} frame={frame} selected={selected} names={false} />}
      <canvas ref={canvas} />
      {empty && <span className={scene.empty}>{t('profile.empty')}</span>}
    </div>
  );
}
