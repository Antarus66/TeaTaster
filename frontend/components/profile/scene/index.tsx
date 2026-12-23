import {
  memo,
  useId,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type CSSProperties,
} from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, CameraControls, ProfileNumber, Text } from '../../../design-system';
import { cameraLabels, occurrenceLabel } from '../../../i18n/profile';
import type { ProfilePoint, SceneProps } from '../../../models/profile/contracts';
import { profileGeometry } from '../../../models/profile/geometry';
import AromaCircle from '../../degustation/aroma-circle/AromaCircle';
import { levels } from './annotations';
import { paint } from './paint';
import {
  clamp,
  hitTest,
  initialCamera,
  matches,
  projection,
  type Mark,
  type XY,
} from './projection';
import { useMotion } from './useMotion';
import s from './scene.module.css';

const Disk = memo(AromaCircle);
const minZoom = 0.68,
  maxZoom = 2.2;
type Drag = XY & { id: number; azimuth: number; tilt: number; moved: boolean };
type Hint = XY & {
  point: ProfilePoint;
  touch: boolean;
  context: object;
  selection: SceneProps['state']['selection'];
  tapped?: boolean;
};
type StageProps = SceneProps & ReturnType<typeof useMotion> & { failed: () => void };

function Stage({
  data,
  state,
  dispatch,
  wheelRect,
  time,
  zoom,
  zoomTo,
  moving,
  failed,
}: StageProps) {
  const { t, i18n } = useTranslation();
  const { view, selection } = state;
  const tower = view === 'tower';
  const numbered = data.tracking && state.infusions;
  const help = useId();
  const canvas = useRef<HTMLCanvasElement>(null);
  const tip = useRef<HTMLOutputElement>(null);
  const drag = useRef<Drag | null>(null);
  const marks = useRef<Mark[]>([]);
  const [hint, show] = useState<Hint>();
  const [bounds, resize] = useState<DOMRectReadOnly>();
  const [camera, orient] = useState(initialCamera);
  const model = useMemo(() => profileGeometry(data), [data]);
  const labels = useMemo(
    () =>
      new Map(
        model.outer.map((leaf) => [
          leaf.id,
          { name: leaf.label(i18n.language), color: leaf.getColor() },
        ]),
      ),
    [model, i18n.language],
  );
  const selected = useMemo(
    () =>
      data.groups.flatMap((group) => {
        if ('number' in selection && group.number !== selection.number) return [];
        return group.picks.filter((id) => !('id' in selection) || id === selection.id);
      }),
    [data.groups, selection],
  );
  const focus = 'id' in selection ? labels.get(selection.id) : undefined;
  const group = 'number' in selection ? selection.number : undefined;
  const summary =
    focus?.name ??
    (group
      ? t('ui.infusion', { number: group })
      : t(data.tracking ? 'ui.allInfusions' : 'ui.allAromas'));
  const empty = !model.planes.some((plane) => plane.points.some((p) => matches(selection, p)));
  const frame =
    bounds &&
    projection(
      bounds,
      wheelRect,
      { ...camera, zoom },
      time,
      state,
      model.planes.at(-1)?.height ?? 55,
      data.tracking ? model.planes.length : 0,
    );
  const slots =
    frame && tower && numbered && !moving ? levels(frame, model.planes, state.names) : [];

  useLayoutEffect(() => {
    const el = canvas.current!;
    function measure() {
      resize(el.getBoundingClientRect());
    }
    measure();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    observer?.observe(el);
    el.addEventListener('contextlost', failed);
    window.addEventListener('resize', measure);
    let disposed = false;
    void document.fonts?.ready.then(() => {
      if (!disposed) measure();
    });
    return () => {
      disposed = true;
      observer?.disconnect();
      el.removeEventListener('contextlost', failed);
      window.removeEventListener('resize', measure);
    };
  }, [failed]);
  // A tap keeps its hint through the trace it just selected. Invalidate
  // both the text and the position when the underlying inspection changes.
  const context = useMemo(
    () => ({
      view,
      bounds,
      language: i18n.language,
      names: state.names,
      infusions: state.infusions,
      tree: data.tree,
    }),
    [view, bounds, i18n.language, state.names, state.infusions, data.tree],
  );
  if (hint && hint.context !== context) show(undefined);
  else if (hint && hint.selection !== selection) {
    if (
      hint.tapped &&
      (selection.kind === 'all' || (selection.kind === 'aroma' && selection.id === hint.point.id))
    )
      show({ ...hint, selection, tapped: false });
    else show(undefined);
  }
  useEffect(() => {
    if (!hint?.touch) return;
    const timeout = window.setTimeout(() => show(undefined), 4500);
    return () => window.clearTimeout(timeout);
  }, [hint]);
  useLayoutEffect(() => {
    const el = canvas.current!;
    return () => {
      const press = drag.current;
      if (press && el.hasPointerCapture(press.id)) el.releasePointerCapture(press.id);
      drag.current = null;
    };
  }, [view]);

  useLayoutEffect(() => {
    if (!frame || !frame.width || !frame.height) return;
    const el = canvas.current!;
    try {
      const ctx = el.getContext('2d');
      if (!ctx) return failed();
      const dpr = Math.min(window.devicePixelRatio || 1, frame.width < 550 ? 2.3 : 2);
      const width = Math.round(frame.width * dpr),
        height = Math.round(frame.height * dpr);
      if (el.width !== width || el.height !== height) {
        el.width = width;
        el.height = height;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      marks.current = paint(ctx, frame, model, state, labels, slots, hint?.point);
      const stage = el.parentElement!;
      stage.dataset.points = String(marks.current.length);
      stage.dataset.labels = String(marks.current.filter((m) => m.label).length);
      if (hint && tip.current) {
        const output = tip.current;
        const above = hint.y - output.offsetHeight - 14;
        output.style.left = clamp(hint.x + 12, 8, frame.width - output.offsetWidth - 8) + 'px';
        output.style.top =
          clamp(above < 5 ? hint.y + 16 : above, 5, frame.height - output.offsetHeight - 5) + 'px';
      }
    } catch {
      failed();
    }
  });

  function find(e: PointerEvent<HTMLCanvasElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const at = { x: e.clientX - box.left, y: e.clientY - box.top };
    const touch = e.pointerType === 'touch';
    const mark = hitTest(marks.current, at, selection, tower, touch);
    return mark && { ...at, point: mark.point, touch, context, selection };
  }
  function down(e: PointerEvent<HTMLCanvasElement>) {
    if (moving || e.button !== 0 || drag.current) return;
    show(undefined);
    drag.current = { ...camera, x: e.clientX, y: e.clientY, id: e.pointerId, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent<HTMLCanvasElement>) {
    if (moving) return;
    const start = drag.current;
    if (!start) {
      if (e.pointerType !== 'touch') show(find(e));
      return;
    }
    if (start.id !== e.pointerId) return;
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y;
    if (Math.hypot(dx, dy) >= 6) start.moved = true;
    if (tower && start.moved)
      orient({
        ...camera,
        azimuth: start.azimuth + dx * 0.011,
        tilt: clamp(start.tilt + dy * 0.006, 0.045, 1.47),
      });
  }
  function release(e: PointerEvent<HTMLCanvasElement>) {
    const start = drag.current;
    if (!start || e.pointerId !== start.id) return;
    drag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
    if (
      moving ||
      e.type !== 'pointerup' ||
      start.moved ||
      Math.hypot(e.clientX - start.x, e.clientY - start.y) >= 6
    )
      return;
    const target = find(e);
    if (!target) return;
    show({ ...target, tapped: true });
    dispatch({ type: 'select', selection: { kind: 'aroma', id: target.point.id } });
  }
  function act(key: string) {
    if (moving) return;
    show(undefined);
    const { tilt, azimuth } = camera;
    switch (key) {
      case 'Home':
        orient(initialCamera);
        zoomTo(1);
        break;
      case '-':
        zoomTo(Math.max(minZoom, zoom / 1.18));
        break;
      case '+':
      case '=':
        zoomTo(Math.min(maxZoom, zoom * 1.18));
        break;
      case 'ArrowLeft':
      case 'ArrowRight':
        orient({ ...camera, azimuth: azimuth + (key === 'ArrowLeft' ? -0.21 : 0.21) });
        break;
      case 'ArrowDown':
      case 'ArrowUp':
        orient({
          ...camera,
          tilt: clamp(tilt + (key === 'ArrowDown' ? -0.08 : 0.08), 0.045, 1.47),
        });
    }
  }
  const toggle = (type: 'names' | 'infusions') => ({
    checked: state[type],
    onChange: () => dispatch({ type }),
  });

  return (
    <div className={s.scene} inert={moving}>
      <div
        className={s.stage}
        data-ready={moving || !frame ? 'moving' : tower ? '3d' : '2d'}
        data-unfold={frame?.unfold.toFixed(3)}
        data-lift={frame?.lift.toFixed(3)}
        data-zoom={zoom.toFixed(2)}
        data-angle={camera.azimuth.toFixed(2)}
      >
        {frame && data.tree && (
          <div
            className={s.disk}
            aria-hidden="true"
            inert
            style={
              {
                transform: 'matrix(' + frame.matrix.join(',') + ')',
                '--unfold': frame.unfold,
                '--inner-opacity': Math.max(0, 1 - frame.unfold * 2),
              } as CSSProperties
            }
          >
            <Disk width={1060} aromaTree={data.tree} selected={selected} projection />
          </div>
        )}
        <span hidden id={help}>
          {t(tower ? 'profile.towerHelp' : 'profile.planHelp')}
        </span>
        <canvas
          ref={canvas}
          tabIndex={moving ? -1 : 0}
          role="img"
          aria-label={t(tower ? 'profile.towerTitle' : 'profile.plan') + ' · ' + summary}
          aria-describedby={help}
          onKeyDown={(e) => {
            if (e.ctrlKey || e.metaKey || e.altKey || moving) return;
            if (
              ['+', '-', '=', 'Home', 'Escape'].includes(e.key) ||
              (tower && e.key.startsWith('Arrow'))
            ) {
              e.preventDefault();
              act(e.key);
            }
          }}
          style={{ cursor: hint ? 'pointer' : tower ? 'grab' : 'crosshair' }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={release}
          onLostPointerCapture={release}
          onPointerCancel={release}
          onPointerLeave={() => {
            if (!hint?.touch) show(undefined);
          }}
        />
        {slots.length > 0 && (
          <div role="group" aria-label={t('profile.levels')}>
            {slots.map(({ number, x, y, size }) => (
              <ProfileNumber
                key={number}
                variant="level"
                number={number}
                className={s.level}
                data-level={number}
                label={t('ui.infusion', { number })}
                active={group === number}
                highlighted={
                  'id' in selection &&
                  !!model.planes.find(
                    (p) => p.number === number && p.points.some((m) => matches(selection, m)),
                  )
                }
                style={{ left: x, top: y, width: size, height: size }}
                onClick={() => {
                  show(undefined);
                  dispatch({ type: 'select', selection: { kind: 'group', number } });
                }}
              />
            ))}
          </div>
        )}
        {hint && !moving && (
          <output ref={tip} className={s.hint}>
            {occurrenceLabel(
              t,
              labels.get(hint.point.id)?.name ?? '',
              hint.point.number,
              hint.point.recorded,
            )}
          </output>
        )}
        {empty && !moving && (
          <div className={s.empty}>
            <Text>{t('profile.empty')}</Text>
          </div>
        )}
      </div>
      {view !== 'wheel' && (
        <CameraControls
          labels={cameraLabels(t)}
          disabled={moving}
          summary={summary}
          names={tower ? toggle('names') : undefined}
          infusions={tower && data.tracking ? toggle('infusions') : undefined}
          onZoomIn={() => act('+')}
          onZoomOut={() => act('-')}
          onReset={() => act('Home')}
          zoomInDisabled={zoom >= maxZoom}
          zoomOutDisabled={zoom <= minZoom}
        />
      )}
    </div>
  );
}

export default function ProfileScene(props: SceneProps) {
  const { t } = useTranslation();
  const [failed, setFailed] = useState(false);
  const fail = useCallback(() => setFailed(true), []);
  const unavailable = !props.data.tree || failed;
  const motion = useMotion(props, unavailable);
  if (props.state.view === 'wheel' && (!motion.moving || unavailable)) return null;
  if (unavailable)
    return (
      <div className={s.fallback}>
        <Alert>{t('profile.unavailable')}</Alert>
        {failed && <Button onClick={() => setFailed(false)}>{t('ui.retry')}</Button>}
      </div>
    );
  return <Stage {...props} {...motion} failed={fail} />;
}
