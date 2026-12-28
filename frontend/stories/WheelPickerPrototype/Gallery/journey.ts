import { paint } from '@/design-system/profile/projection/paint';
import { initialCamera, projection, stops } from '@/design-system/profile/projection/projection';
import type { PremiumStyle, TastingStyle } from '@/design-system/profile/styles/catalog';
import { profileGeometry } from '@/shared/models/profile';
import { profileFixtures, profileState } from '@stories/profile/profileFixtures';
import { selected } from '@stories/review/historicalWheel';
import { wheels, type Choice } from '@stories/WheelPickerPrototype/catalog';

export type PreviewKey = Choice | PremiumStyle;

export function presentation(key: PreviewKey): TastingStyle {
  return key === 'minimal' || key === 'room' ? 'classic' : key;
}

// All six cards use the Spring Mist example. Restore the original IDs before
// plotting the aromas shared with the provisional Minimalist vocabulary.
const spring = profileFixtures.spring;
const standard = profileGeometry(spring);
const minimal = profileGeometry({
  ...spring,
  tree: wheels.minimal.tree,
  groups: spring.groups.map((group) => ({
    ...group,
    picks: group.picks.map((id) => selected[Number(id)] ?? id),
  })),
});

const view = { ...profileState, names: false, infusions: false };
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
export function play(key: PreviewKey, disk: HTMLElement, canvas: HTMLCanvasElement, size: number) {
  const ctx = canvas.getContext('2d');

  if (!ctx) return;

  const model = key === 'minimal' ? minimal : standard;
  const labels = new Map(
    model.outer.map((leaf) => [leaf.id, { name: leaf.label('en'), color: leaf.getColor() }]),
  );
  const bounds = { width: size, height: size, top: 0, left: 0 };
  const height = model.planes.at(-1)?.height ?? 0;
  const style = presentation(key);
  const start = performance.now();
  const scale = canvas.width / size;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  let pending = 0;
  let last = -1;
  function draw(now: number) {
    pending = requestAnimationFrame(draw);
    const time = pose(Math.max(0, now - start));

    if (time === last || !ctx) return;

    last = time;
    const frame = projection(bounds, bounds, initialCamera, time, view, height, 0);
    disk.style.transform = 'matrix(' + frame.matrix.join(',') + ')';
    disk.style.setProperty('--unfold', String(frame.unfold));
    disk.style.setProperty('--inner-opacity', String(Math.max(0, 1 - frame.unfold * 2)));
    canvas.dataset.view = time === 0 ? 'wheel' : time <= stops.profile ? 'profile' : 'tower';
    paint(ctx, frame, model, view, labels, [], undefined, style);
  }
  pending = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(pending);
    disk.style.transform = 'scale(' + size / 1060 + ')';
    disk.style.removeProperty('--unfold');
    disk.style.removeProperty('--inner-opacity');
  };
}
