import {
  memo,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { useTranslation } from 'react-i18next';
import { CameraControls, Heading, Text } from '@/design-system';
import { cameraLabels, occurrenceLabel } from '@/design-system/labels/profile';
import { clamp, type Camera } from '@/design-system/profile/projection/projection';
import { useSquare } from '@/shared/hooks';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { flowingTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import { clouds } from '@stories/CloudStudiesPrototype/art/clouds';
import { labels, type Layer, type Mark } from '@stories/CloudStudiesPrototype/model';
import {
  draw,
  frame,
  height,
  paperSize,
  start,
  width,
} from '@stories/CloudStudiesPrototype/art/render';
import s from '@stories/CloudStudiesPrototype/Studio.module.css';

const Paper = memo(function Paper({ picks }: { picks: string[] }) {
  return (
    <AromaCircle
      width={paperSize}
      aromaTree={flowingTree}
      face="cloudy-mountains"
      projection
      selected={picks}
    />
  );
});

type Props = {
  layers: Layer[];
  tower?: boolean;
  trace: (id: string) => void;
};
type Drag = { x: number; y: number; from: Camera; moved: boolean };
export function Plate({ layers, tower = false, trace }: Props) {
  const { t, i18n } = useTranslation();
  const copy = labels(i18n.language);
  const title = t(tower ? 'profile.tower' : 'profile.plan');
  const { ref, size } = useSquare();
  const [camera, aim] = useState(start);
  const [draft, moving] = useState(false);
  const [hover, hint] = useState<Mark>();
  const drag = useRef<Drag | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useMemo(() => frame(camera, tower), [camera, tower]);
  const points = useMemo(() => layers.flatMap((l) => l.points), [layers]);
  const picks = useMemo(() => [...new Set(points.map((p) => p.id))], [points]);
  const solid = useMemo(() => (tower ? clouds(layers) : []), [tower, layers]);

  useLayoutEffect(() => {
    const el = canvas.current;

    if (el) draw(el, { points, solid, view, tower, draft });
  }, [points, solid, view, tower, draft]);

  function rotate(from: Camera, x: number, y: number) {
    aim({ ...from, azimuth: from.azimuth + x, tilt: clamp(from.tilt + y, 0.035, 1.42) });
  }
  const zoom = (factor: number) => aim({ ...camera, zoom: clamp(camera.zoom * factor, 0.7, 1.85) });
  const keys: Record<string, () => void> = {
    '+': () => zoom(1.15),
    '=': () => zoom(1.15),
    '-': () => zoom(1 / 1.15),
    Home: () => aim(start),
    ...(tower
      ? {
          ArrowRight: () => rotate(camera, 0.23, 0),
          ArrowLeft: () => rotate(camera, -0.23, 0),
          ArrowUp: () => rotate(camera, 0, 0.1),
          ArrowDown: () => rotate(camera, 0, -0.1),
        }
      : {}),
  };

  function nearest(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.x) * width) / rect.width;
    const y = ((event.clientY - rect.y) * height) / rect.height;
    let distance = event.pointerType === 'touch' ? 22 : 12;
    let hit: Mark | undefined;

    for (const p of points) {
      const xy = view.at(p);
      const d = Math.hypot(xy.x - x, xy.y - y);

      if (d < distance) {
        hit = p;
        distance = d;
      }
    }

    return hit;
  }
  function move(event: PointerEvent<HTMLCanvasElement>) {
    const down = drag.current;

    if (!down) {
      hint(nearest(event));
      return;
    }

    const x = event.clientX - down.x;
    const y = event.clientY - down.y;

    if (Math.hypot(x, y) > 4) down.moved = true;

    if (down.moved && tower) {
      hint(undefined);
      moving(true);
      rotate(down.from, x * 0.011, y * 0.007);
    }
  }
  function end() {
    drag.current = null;
    moving(false);
  }
  const active = hover && points.includes(hover) ? hover : undefined;
  const message = active
    ? occurrenceLabel(t, active.name, active.number, active.recorded)
    : undefined;
  const ratio = size / width;
  function keyboard(e: KeyboardEvent<HTMLCanvasElement>) {
    if (!e.metaKey && !e.ctrlKey && Object.hasOwn(keys, e.key)) {
      e.preventDefault();
      keys[e.key]();
    }
  }
  function begin(e: PointerEvent<HTMLCanvasElement>) {
    if (!e.isPrimary || e.button !== 0) return;

    drag.current = { x: e.clientX, y: e.clientY, from: camera, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function finish(e: PointerEvent<HTMLCanvasElement>) {
    const p = nearest(e);

    if (drag.current && !drag.current.moved && p) {
      trace(p.id);
      hint(undefined);
    }

    end();
  }
  const leave = () => hint(undefined);
  const levels =
    tower &&
    layers.map((l) => (
      <div
        key={l.number}
        className={s.level}
        data-blank={!l.points.length}
        style={{ top: view.at({ x: 0, z: 0, y: l.height }).y }}
      >
        {l.number}
      </div>
    ));
  return (
    <section className={s.plate} data-tower={tower} aria-label={title}>
      <Heading size="card" level={2}>
        {title}
      </Heading>
      <div ref={ref} className={s.art} data-study="B">
        <div className={s.sheet} aria-hidden="true" style={{ transform: 'scale(' + ratio + ')' }}>
          <div className={s.paper} style={{ transform: view.transform }}>
            <Paper picks={picks} />
          </div>
          {levels}
        </div>
        <canvas
          ref={canvas}
          role="img"
          aria-label={title + ' · ' + t(tower ? 'profile.towerHelp' : 'profile.planHelp')}
          data-amount={points.length}
          data-solid={solid.length}
          data-turn={camera.azimuth}
          tabIndex={0}
          onKeyDown={keyboard}
          onPointerDown={begin}
          onPointerMove={move}
          onPointerUp={finish}
          onLostPointerCapture={end}
          onPointerCancel={end}
          onPointerLeave={leave}
        />
        {!points.length && <div className={s.empty}>{t('profile.empty')}</div>}
        {message && <span className={s.hint}>{message}</span>}
      </div>
      <div className={s.caption}>
        <Text tone="muted">
          {tower ? copy.height + ' · ' + t('profile.rotate') : copy.measure + ' · 1–5'}
        </Text>
        <CameraControls
          labels={cameraLabels(t)}
          onZoomIn={keys['+']}
          onZoomOut={keys['-']}
          zoomInDisabled={camera.zoom >= 1.85}
          zoomOutDisabled={camera.zoom <= 0.7}
          onReset={keys.Home}
        />
      </div>
    </section>
  );
}
