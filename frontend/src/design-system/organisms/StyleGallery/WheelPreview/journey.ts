import { dianHong } from '@/design-system/profile/dianHong';
import { lotusPaper } from '@/design-system/wheels/designs/LotusFolio/profile/fibre';
import {
  loadRelief,
  type CreateRelief,
} from '@/design-system/wheels/designs/CloudyMountains/profile/draw';
import type { FamilyDrawing } from '@/shared/models/wheel';
import { glazeData } from '@/design-system/wheels/designs/GlazedCup/profile/contract';
import { paint, type ProfileSurface } from '@/design-system/profile/projection/paint';
import { projection, stops } from '@/design-system/profile/projection/projection';
import type { PremiumStyle, TastingStyle } from '@/design-system/profile/styles/catalog';
import { sceneGeometry, sceneLabels, sceneCamera } from '@/design-system/wheels/rendering/scene';
import type { ProfileState } from '@/shared/types/profile';
import {
  flowingTree,
  infusions,
  profileTree,
  shinoTree,
  minimalTree,
} from '@/design-system/organisms/StyleGallery/WheelPreview/spring';

export type PreviewKey =
  'shino' | 'citrus' | 'minimal' | 'room' | 'lotus' | 'cloudy-mountains' | PremiumStyle;

export function presentation(key: PreviewKey): TastingStyle {
  return key === 'minimal' ? 'minimalist' : key === 'room' ? 'classic' : key;
}

const spring = { tracking: true, groups: infusions };
const standard = sceneGeometry({ data: { ...spring, tree: profileTree }, style: 'classic' });
const minimal = sceneGeometry({ data: { ...spring, tree: minimalTree }, style: 'minimalist' });
const current = {
  tracking: dianHong.tracking,
  groups: dianHong.groups.map((group) => ({ ...group, fields: [] })),
};
const shared = { ...current, tree: flowingTree };
const grouped = sceneGeometry({ data: shared, style: 'lotus' });
const nested = {
  flowing: sceneGeometry({ data: shared, style: 'minimalist', face: 'flowing' }),
  citrus: sceneGeometry({ data: shared, style: 'citrus', face: 'citrus' }),
  'cloudy-mountains': sceneGeometry({
    data: shared,
    style: 'cloudy-mountains',
    face: 'cloudy-mountains',
  }),
};

export const shino = sceneGeometry({ data: { ...current, tree: shinoTree }, style: 'shino' });

export const view: ProfileState = {
  view: 'profile',
  panel: 'table',
  selection: { kind: 'all' },
  names: false,
  infusions: false,
};
const profilePause = 640;
const towerPause = 1050;
const atTower = stops.tower + profilePause;
const returning = atTower + towerPause;
const backAtWheel = returning + stops.tower / 1.35;

function pose(elapsed: number) {
  const t = (elapsed * 1.32) % (backAtWheel + 800);

  if (t <= stops.profile) return t;

  if (t <= stops.profile + profilePause) return stops.profile;

  if (t <= atTower) return t - profilePause;

  if (t <= returning) return stops.tower;

  return Math.max(0, stops.tower - (t - returning) * 1.35);
}

// Keep the disk and the projected canvas on the same clock, including the return.
export function play(
  key: PreviewKey,
  disk: HTMLElement,
  canvas: HTMLCanvasElement,
  size: number,
  failed: () => void,
  setFanOpening: (progress: number) => void,
  currentSurface: (lift: number) => ProfileSurface | undefined,
  face?: FamilyDrawing,
  teaWheel = false,
) {
  const flowing = face === 'flowing';
  const model = face
    ? nested[face]
    : key === 'shino'
      ? shino
      : key === 'minimal'
        ? minimal
        : teaWheel
          ? grouped
          : standard;
  canvas.dataset.infusions = String(model.planes.length);
  canvas.dataset.points = String(model.planes.flatMap((plane) => plane.points).length);
  const glaze = flowing ? glazeData(model, view.selection) : undefined;
  const style = presentation(key);
  const labels = sceneLabels(model, 'en', style);
  const bounds = { width: size, height: size, top: 0, left: 0 };
  const height = model.planes.at(-1)?.height ?? 0;
  let start = performance.now();
  let active = true;
  let relief: ReturnType<CreateRelief> | undefined;

  if (style === 'cloudy-mountains') {
    void loadRelief()
      .then((create) => {
        if (!active) return;

        relief = create(model, labels, () => {
          restore();
          failed();
        });
        last = -1;
      })
      .catch(() => {
        if (active) {
          restore();
          failed();
        }
      });
  }

  const scale = canvas.width / size;
  let ctx: CanvasRenderingContext2D | null = null;
  let pending = 0;
  let last = -1;
  const releasePaper =
    style === 'lotus'
      ? lotusPaper.subscribe(() => {
          last = -1;
        })
      : undefined;
  function draw(now: number) {
    try {
      if (!ctx) {
        ctx = canvas.getContext('2d');

        if (!ctx) return failed();

        ctx.setTransform(scale, 0, 0, scale, 0, 0);
      }

      drawFrame(now, ctx);
      pending = requestAnimationFrame(draw);
    } catch {
      restore();
      failed();
    }
  }
  function drawFrame(now: number, ctx: CanvasRenderingContext2D) {
    const elapsed = Math.max(0, now - start);
    const hold = style === 'cloudy-mountains' && !relief && elapsed > stops.profile;

    if (hold) start = now - stops.profile;

    const time = pose(hold ? stops.profile : elapsed);

    if (time === last) return;

    last = time;
    const frame = projection(
      bounds,
      bounds,
      sceneCamera(style, face),
      time,
      view,
      height,
      0,
      style,
      flowing,
    );

    if (frame.fanOpening !== undefined) setFanOpening(frame.fanOpening);

    disk.style.transform = 'matrix(' + frame.matrix.join(',') + ')';
    disk.style.setProperty('--lift', String(frame.lift));
    disk.style.setProperty('--unfold', String(frame.unfold));
    disk.style.setProperty('--inner-opacity', String(Math.max(0, 1 - frame.unfold * 2)));
    canvas.dataset.view = time === 0 ? 'wheel' : time <= stops.profile ? 'profile' : 'tower';
    const surface = currentSurface(frame.lift);
    const ceramic = key === 'shino' && frame.lift > 0 && surface !== undefined;

    if (key === 'shino') {
      disk.style.visibility = ceramic ? 'hidden' : '';

      if (ceramic) canvas.dataset.surface = 'kiln-freckles';
      else if (surface) canvas.dataset.surface = 'painted-petals';
    }

    paint(ctx, frame, model, view, labels, [], undefined, {
      style,
      glaze,
      surface,
      paperTile: lotusPaper.read(),
      preview: true,
      relief,
    });
  }
  pending = requestAnimationFrame(draw);
  return restore;
  function restore() {
    releasePaper?.();
    active = false;
    disk.style.visibility = '';
    relief?.dispose();
    relief = undefined;
    cancelAnimationFrame(pending);
    disk.style.transform = 'scale(' + size / 1060 + ')';
    disk.style.removeProperty('--unfold');
    disk.style.removeProperty('--lift');
    disk.style.removeProperty('--inner-opacity');
  }
}
