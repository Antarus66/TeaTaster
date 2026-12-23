import type {
  ProfilePoint,
  ProfileState,
  Selection,
  View,
} from '../../../models/profile/contracts';
import { wheelSize } from '../../../models/profile/geometry';
import { mix, polar, type Vertex } from '../../../models/profile/geometry/folds';

export const stops: Record<View, number> = { wheel: 0, profile: 960, tower: 2410 };
export const clamp = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x));
export const ease = (t: number) => t ** 3 * (10 + t * (-15 + t * 6));
export const initialCamera = { azimuth: -0.66, tilt: 0.226, zoom: 1 };
export type Camera = typeof initialCamera;
type Rect = Pick<DOMRectReadOnly, 'width' | 'height' | 'left' | 'top'>;
export type XY = { x: number; y: number };

export function matches(selection: Selection, point: ProfilePoint) {
  return (
    (!('number' in selection) || point.number === selection.number) &&
    (!('id' in selection) || point.id === selection.id)
  );
}

// Orthographic projection. The SVG lives at y = 0, so its CSS transform is
// the same x/z basis used to place the drawing, leaders and pointer targets.
export function projection(
  stage: Rect,
  wheel: Rect | undefined,
  camera: Camera,
  time: number,
  state: ProfileState,
  lastHeight: number,
  levelCount: number,
) {
  const { width, height } = stage;
  const unfold = ease(clamp(time / stops.profile));
  const lift = ease(clamp((time - stops.profile) / (stops.tower - stops.profile)));
  const narrow = width < 560;
  const rows = Math.max(1, Math.floor((height - 6) / 24));
  const columns = Math.max(1, Math.ceil(levelCount / rows));
  const size = Math.min(44, (height - 6) / Math.max(1, Math.ceil(levelCount / columns)));
  const reserved =
    state.infusions && levelCount && (state.names || columns > 1)
      ? Math.max(44, columns * size + 5) * lift
      : 0;
  const span = width - reserved;
  const elevation = mix(Math.PI / 2, camera.tilt, lift);
  const a = camera.azimuth * lift;
  const c = Math.cos(a),
    s = Math.sin(a);
  const tilt = Math.sin(elevation),
    rise = lift === 0 ? 0 : Math.cos(elevation);
  const fit = Math.min(
    span / mix(wheelSize, narrow ? 700 : 825, lift),
    height / (wheelSize + 41 * lift + 155 * Math.sin(Math.PI * lift)),
  );
  const scale = mix(wheel?.width ? wheel.width / wheelSize : fit, fit, unfold) * camera.zoom;
  const cx = mix(
    wheel?.width ? wheel.left + wheel.width / 2 - stage.left : width / 2,
    span / 2 - (narrow ? 0 : 8 * lift),
    unfold,
  );
  const cy = mix(
    wheel?.height ? wheel.top + wheel.height / 2 - stage.top : height / 2,
    height / 2 + scale * (lastHeight / 2 - 16) * rise,
    unfold,
  );
  function project({ x, y, z }: Vertex): XY {
    return { x: cx + scale * (x * c + z * s), y: cy + scale * ((z * c - x * s) * tilt - y * rise) };
  }
  function mark(p: ProfilePoint) {
    const travel = 1 - (1 - clamp(unfold / 0.62)) ** 2;
    return project(travel === 1 ? p : polar(p.angle, mix(246, p.radius, travel), p.y));
  }
  const k = (scale * wheelSize) / 1060;
  const matrix = [k * c, -k * tilt * s, k * s, k * tilt * c, cx - width / 2, cy - height / 2];
  return { width, height, span, cx, cy, scale, matrix, lift, unfold, project, mark, size, columns };
}
export type Projection = ReturnType<typeof projection>;

export type Mark = XY & {
  point: ProfilePoint;
  name: string;
  color: string;
  label?: { left: number; right: number; top: number; bottom: number };
};

export function hitTest(
  marks: Mark[],
  at: XY,
  selection: Selection,
  tower: boolean,
  touch: boolean,
) {
  let best: Mark | undefined;
  let distance = touch ? 24 : tower ? 20 : 22;
  for (const mark of marks) {
    const d = Math.hypot(at.x - mark.x, at.y - mark.y);
    if (d < distance || (d === distance && (!best || matches(selection, mark.point)))) {
      distance = d;
      best = mark;
    }
  }
  return (
    best ??
    marks.find(
      ({ label }) =>
        label &&
        at.x >= label.left &&
        at.x <= label.right &&
        at.y >= label.top &&
        at.y <= label.bottom,
    )
  );
}
