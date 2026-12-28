import { citrusPigment } from '@/design-system/profile/styles/citrus';
import { shinoAngles, type FamilyDrawing } from '@/shared/models/wheel';
import { glazeData } from '@/design-system/profile/glaze/contract';
import { paint, type ProfileSurface } from '@/design-system/profile/projection/paint';
import {
  glazedCamera,
  citrusCamera,
  initialCamera,
  projection,
  stops,
} from '@/design-system/profile/projection/projection';
import type { PremiumStyle, TastingStyle } from '@/design-system/profile/styles/catalog';
import { profileGeometry } from '@/shared/models/profile';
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
const standard = profileGeometry({ ...spring, tree: profileTree });
const minimal = profileGeometry({ ...spring, tree: minimalTree });
const shared = { ...spring, tree: flowingTree };
const nested = {
  flowing: profileGeometry(shared, 'flowing'),
  citrus: profileGeometry(shared, 'citrus'),
  'cloudy-mountains': profileGeometry(shared, 'cloudy-mountains'),
};

const shino = profileGeometry(
  { ...spring, tree: shinoTree },
  undefined,
  'raised',
  shinoAngles(shinoTree),
);

const view: ProfileState = {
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
  currentSurface: () => ProfileSurface | undefined,
  face?: FamilyDrawing,
) {
  const flowing = face === 'flowing';
  const model = face
    ? nested[face]
    : key === 'shino'
      ? shino
      : key === 'minimal'
        ? minimal
        : standard;
  const glaze = flowing ? glazeData(model, view.selection) : undefined;
  const labels = new Map(
    model.outer.map((leaf) => [
      leaf.id,
      { name: leaf.label('en'), color: key === 'citrus' ? citrusPigment(leaf) : leaf.getColor() },
    ]),
  );
  const bounds = { width: size, height: size, top: 0, left: 0 };
  const height = model.planes.at(-1)?.height ?? 0;
  const style = presentation(key);
  const start = performance.now();
  const scale = canvas.width / size;
  let ctx: CanvasRenderingContext2D | null = null;
  let pending = 0;
  let last = -1;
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
    const time = pose(Math.max(0, now - start));

    if (time === last) return;

    last = time;
    const frame = projection(
      bounds,
      bounds,
      key === 'citrus' ? citrusCamera : flowing ? glazedCamera : initialCamera,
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
    paint(ctx, frame, model, view, labels, [], undefined, {
      style,
      glaze,
      surface: currentSurface(),
      preview: true,
    });
  }
  pending = requestAnimationFrame(draw);
  return restore;
  function restore() {
    cancelAnimationFrame(pending);
    disk.style.transform = 'scale(' + size / 1060 + ')';
    disk.style.removeProperty('--unfold');
    disk.style.removeProperty('--lift');
    disk.style.removeProperty('--inner-opacity');
  }
}
