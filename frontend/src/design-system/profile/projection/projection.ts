import { mix, polar, wheelSize, type Vertex } from '@/shared/models/profile';
import type { ProfilePoint, ProfileState, Selection, View } from '@/shared/types/profile';
import type { TastingStyle } from '@/design-system/profile/styles/catalog';

export const stops: Record<View, number> = { wheel: 0, profile: 960, tower: 2410 };
// Give the two edges time to meet before revealing the measurements.
const fanDuration = 760;
export const clamp = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x));
export const ease = (t: number) => t ** 3 * (10 + t * (-15 + t * 6));
export const initialCamera = { azimuth: -0.66, tilt: 0.226, zoom: 1 };
// The Glazed Cup study uses the opposite sign convention for azimuth.
export const glazedCamera = { azimuth: 0.28, tilt: 0.35, zoom: 1 };
export type Camera = typeof initialCamera;
export const citrusCamera: Camera = { azimuth: -0.44, tilt: 0.309, zoom: 1 };
type Rect = Pick<DOMRectReadOnly, 'width' | 'height' | 'left' | 'top'>;
export type XY = { x: number; y: number };

export function matches(selection: Selection, point: ProfilePoint) {
  return (
    (!('number' in selection) || point.number === selection.number) &&
    (!('id' in selection) || point.id === selection.id)
  );
}

// Labels and multiple columns of numbered markers need a dedicated rail.
function infusionRail(
  { width, height }: Rect,
  state: ProfileState,
  levelCount: number,
  lift: number,
) {
  const rows = Math.max(1, Math.floor((height - 6) / 24));
  const columns = Math.max(1, Math.ceil(levelCount / rows));
  const size = Math.min(44, (height - 6) / Math.max(1, Math.ceil(levelCount / columns)));
  const reserved =
    state.infusions && levelCount && (state.names || columns > 1)
      ? Math.max(44, columns * size + 5) * lift
      : 0;
  return { span: width - reserved, columns, size };
}

function cameraBasis(camera: Camera, lift: number) {
  const elevation = mix(Math.PI / 2, camera.tilt, lift);
  const azimuth = camera.azimuth * lift;

  return {
    cosine: Math.cos(azimuth),
    sine: Math.sin(azimuth),
    tilt: Math.sin(elevation),
    rise: lift === 0 ? 0 : Math.cos(elevation),
  };
}

function wheelTransform(
  { cosine, sine, tilt }: ReturnType<typeof cameraBasis>,
  scale: number,
  offsetX: number,
  offsetY: number,
) {
  const k = (scale * wheelSize) / 1060;
  return [k * cosine, -k * tilt * sine, k * sine, k * tilt * cosine, offsetX, offsetY];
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
  style: TastingStyle = 'classic',
  flowing = false,
) {
  const { width, height } = stage;
  const travel = ease(clamp(time / stops.profile));
  const fanOpening = style === 'folds' ? ease(clamp(time / fanDuration)) : undefined;
  const unfold =
    style === 'folds' ? ease(clamp((time - fanDuration) / (stops.profile - fanDuration))) : travel;
  const lift = ease(clamp((time - stops.profile) / (stops.tower - stops.profile)));
  const narrow = width < 560;
  const { span, columns, size } = infusionRail(stage, state, levelCount, lift);

  const basis = cameraBasis(camera, lift);
  const { cosine, sine, tilt, rise } = basis;
  const glazedHeight = Math.max(lastHeight * rise + 550 * tilt, 620);
  const fit = flowing
    ? Math.min(
        (span - 7) / mix(wheelSize, narrow ? wheelSize : 803, lift),
        (height - 8) / mix(wheelSize, glazedHeight, lift),
      )
    : Math.min(
        span / mix(wheelSize, narrow ? 700 : 825, lift),
        height / (wheelSize + 41 * lift + 155 * Math.sin(Math.PI * lift)),
      );
  const scale = mix(wheel?.width ? wheel.width / wheelSize : fit, fit, travel) * camera.zoom;
  const cx = mix(
    wheel?.width ? wheel.left + wheel.width / 2 - stage.left : width / 2,
    span / 2 - (narrow || flowing ? 0 : 8 * lift),
    travel,
  );
  const cy = mix(
    wheel?.height ? wheel.top + wheel.height / 2 - stage.top : height / 2,
    height / 2 +
      scale * (flowing ? (lastHeight * rise) / 2 - 62 * tilt * lift : (lastHeight / 2 - 16) * rise),
    travel,
  );

  function project({ x, y, z }: Vertex): XY {
    return {
      x: cx + scale * (x * cosine + z * sine),
      y: cy + scale * ((z * cosine - x * sine) * tilt - y * rise),
    };
  }

  function mark(p: ProfilePoint) {
    const inward = 1 - (1 - clamp(unfold / 0.62)) ** 2;
    return project(inward === 1 ? p : polar(p.angle, mix(246, p.radius, inward), p.y));
  }

  const matrix = wheelTransform(basis, scale, cx - width / 2, cy - height / 2);

  return {
    width,
    height,
    span,
    cx,
    cy,
    scale,
    matrix,
    basis,
    lift,
    unfold,
    fanOpening,
    project,
    mark,
    size,
    columns,
  };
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
  visible?: (point: ProfilePoint) => boolean,
) {
  let best: Mark | undefined;
  let distance = touch ? 24 : tower ? 20 : 22;

  for (const mark of marks) {
    const d = Math.hypot(at.x - mark.x, at.y - mark.y);

    if (d > distance || (visible && !visible(mark.point))) continue;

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

// A drag must not also select an aroma when the pointer is released.
export const dragThreshold = 6;
const clampTilt = (tilt: number) => clamp(tilt, 0.045, 1.47);

export function dragCamera(start: Pick<Camera, 'azimuth' | 'tilt'>, dx: number, dy: number) {
  return {
    azimuth: start.azimuth + dx * 0.011,
    tilt: clampTilt(start.tilt + dy * 0.006),
  };
}

export function rotateCamera(camera: Camera, key: string) {
  switch (key) {
    case 'ArrowLeft':
    case 'ArrowRight':
      return { ...camera, azimuth: camera.azimuth + (key === 'ArrowLeft' ? -0.21 : 0.21) };
    case 'ArrowDown':
    case 'ArrowUp':
      return { ...camera, tilt: clampTilt(camera.tilt + (key === 'ArrowDown' ? -0.08 : 0.08)) };
    default:
      return camera;
  }
}
