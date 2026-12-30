import { useLotusPaper } from '@/design-system/wheels/designs/LotusFolio/profile/fibre';
import type { CreateRelief } from '@/design-system/wheels/designs/CloudyMountains/profile/draw';
import {
  glazeData,
  type CreateTower,
} from '@/design-system/wheels/designs/GlazedCup/profile/contract';
import { useTowerLayer } from '@/design-system/wheels/designs/GlazedCup/profile/useTower';
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type RefObject,
} from 'react';
import { useTranslation } from 'react-i18next';

import type { FamilyDrawing } from '@/shared/models/wheel';
import { aromaTrace } from '@/design-system/wheels/rendering/trace';
import { sceneGeometry, sceneLabels, sceneCamera } from '@/design-system/wheels/rendering/scene';
import type { ProfilePoint, SceneProps } from '@/shared/types/profile';

import { levels } from '@/design-system/profile/projection/annotations';
import { useKiln } from '@/design-system/wheels/designs/Shino/profile/useKiln';
import { usePaintedPetals } from '@/design-system/wheels/designs/Shino/profile/painted';
import { useAppearance } from '@/design-system/profile/styles/appearance';
import { paint } from '@/design-system/profile/projection/paint';
import {
  clamp,
  hitTest,
  type initialCamera,
  matches,
  projection,
  type Mark,
  type Projection,
  type XY,
} from '@/design-system/profile/projection/projection';
import type { useMotion } from '@/design-system/organisms/ProfileScene/useMotion';

// A pointer crossing this distance must never also select a point on release.
// Avoid drawing the flat petals on lifted planes while WebGL loads.
const pendingKiln = () => () => {};

const dragThreshold = 6;
const clampTilt = (tilt: number) => clamp(tilt, 0.045, 1.47);
const minZoom = 0.68;
const maxZoom = 2.2;
type Drag = XY & { id: number; azimuth: number; tilt: number; moved: boolean };

type Hint = XY & {
  point: ProfilePoint;
  touch: boolean;
  context: object;
  selection: SceneProps['state']['selection'];
  tapped?: boolean;
};

export type StageProps = SceneProps &
  ReturnType<typeof useMotion> & {
    failed: () => void;
    towerFailed?: () => void;
    factory?: CreateTower;
    createRelief?: CreateRelief;
  };

export function useStageBounds(canvas: RefObject<HTMLCanvasElement | null>, failed: () => void) {
  const [bounds, resize] = useState<DOMRectReadOnly>();

  useLayoutEffect(() => {
    const el = canvas.current;

    if (!el) return;

    const measure = () => {
      resize(el.getBoundingClientRect());
    };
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
  }, [canvas, failed]);

  return bounds;
}

export function useStageModel(
  data: SceneProps['data'],
  state: SceneProps['state'],
  mode: SceneProps['mode'],
  face?: FamilyDrawing,
) {
  const { t, i18n } = useTranslation();
  const { selection } = state;
  const placement = mode === 'live' ? 'wheel' : 'raised';
  const { style } = useAppearance();
  const model = useMemo(
    () => sceneGeometry({ data, style, face, placement }),
    [data, style, face, placement],
  );
  const labels = useMemo(
    () => sceneLabels(model, i18n.language, style),
    [model, i18n.language, style],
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

  return { model, labels, selected, group, summary, empty };
}

function useStageHint(
  data: SceneProps['data'],
  state: SceneProps['state'],
  bounds: DOMRectReadOnly | undefined,
  language: string,
) {
  const { view, selection } = state;
  const [hint, show] = useState<Hint>();
  // A tap keeps its hint through the trace it just selected. Invalidate
  // both the text and the position when the underlying inspection changes.
  const context = useMemo(
    () => ({
      view,
      bounds,
      language,
      names: state.names,
      infusions: state.infusions,
      data,
    }),
    [view, bounds, language, state.names, state.infusions, data],
  );

  if (hint && hint.context !== context) {
    show(undefined);
  } else if (hint && hint.selection !== selection) {
    if (
      hint.tapped &&
      (selection.kind === 'all' || (selection.kind === 'aroma' && selection.id === hint.point.id))
    ) {
      show({ ...hint, selection, tapped: false });
    } else {
      show(undefined);
    }
  }

  useEffect(() => {
    if (!hint?.touch) return;

    const timeout = window.setTimeout(() => show(undefined), 4500);
    return () => window.clearTimeout(timeout);
  }, [hint]);

  return { hint, show, context };
}

export function prepareCanvas(el: HTMLCanvasElement, frame: Projection) {
  const ctx = el.getContext('2d');

  if (!ctx) return null;

  const dpr = Math.min(window.devicePixelRatio || 1, frame.width < 550 ? 2.3 : 2);
  const width = Math.round(frame.width * dpr);
  const height = Math.round(frame.height * dpr);

  if (el.width !== width || el.height !== height) {
    el.width = width;
    el.height = height;
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function positionHint(output: HTMLOutputElement, hint: XY, frame: Projection) {
  const above = hint.y - output.offsetHeight - 14;
  output.style.left = clamp(hint.x + 12, 8, frame.width - output.offsetWidth - 8) + 'px';
  output.style.top =
    clamp(above < 5 ? hint.y + 16 : above, 5, frame.height - output.offsetHeight - 5) + 'px';
}

function useStageCamera(
  zoom: number,
  zoomTo: (zoom: number) => void,
  moving: boolean,
  show: (hint: Hint | undefined) => void,
  home: typeof initialCamera,
) {
  const [camera, orient] = useState(home);

  function act(key: string) {
    if (moving) return;

    show(undefined);
    const { tilt, azimuth } = camera;
    switch (key) {
      case 'Home':
        orient(home);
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
          tilt: clampTilt(tilt + (key === 'ArrowDown' ? -0.08 : 0.08)),
        });
    }
  }

  return { camera, orient, act };
}

export function useStage({
  data,
  mode,
  state,
  dispatch,
  wheelRect,
  time,
  zoom,
  zoomTo,
  moving,
  failed,
  towerFailed = failed,
  factory,
  createRelief,
}: StageProps) {
  const { style, recover, face, surface: override } = useAppearance();
  const paperTile = useLotusPaper(style === 'lotus');
  const flowing = face === 'flowing';
  // Only uniformly spaced editions can recover using the classic disk.
  const projectionFailure = !face && style !== 'classic' && recover ? recover : failed;
  const petals = usePaintedPetals(style === 'shino' && !override);

  const { t, i18n } = useTranslation();
  const { view, selection } = state;
  const tower = view === 'tower';
  const numbered = data.tracking && state.infusions;
  const help = useId();
  const canvas = useRef<HTMLCanvasElement>(null);
  const bounds = useStageBounds(canvas, failed);
  const tip = useRef<HTMLOutputElement>(null);
  const drag = useRef<Drag | null>(null);
  const marks = useRef<Mark[]>([]);
  const profile = useStageModel(data, state, mode, face);
  const { model, labels } = profile;
  const glaze = useMemo(
    () => (flowing ? glazeData(model, selection) : undefined),
    [model, flowing, selection],
  );
  const links = useMemo(
    () =>
      override
        ? undefined
        : aromaTrace({
            tracking: data.tracking,
            view,
            selection,
            model,
            labels,
            style,
            face,
            pairs: glaze?.pairs,
          }),
    [override, data.tracking, view, selection, model, labels, style, face, glaze],
  );
  const { hint, show, context } = useStageHint(data, state, bounds, i18n.language);
  const { camera, orient, act } = useStageCamera(
    zoom,
    zoomTo,
    moving,
    show,
    sceneCamera(style, face),
  );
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
      style,
      flowing,
    );
  const lifted = !!frame?.lift;
  const needsCeramic = style === 'shino' && !override && (tower || lifted);
  const { sections, kiln } = useKiln(needsCeramic ? model : undefined, towerFailed);
  const ceramic = lifted ? kiln : undefined;
  const relief = useMemo(
    () => (lifted ? createRelief?.(model, labels, selection) : undefined),
    [lifted, createRelief, model, labels, selection],
  );
  const showLayer = Boolean(factory && glaze && frame && (tower || frame.lift > 0));
  const layer = useTowerLayer(showLayer ? factory : undefined, frame, glaze, towerFailed);
  const slots =
    frame && tower && numbered && !moving ? levels(frame, model.planes, state.names) : [];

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
      const ctx = prepareCanvas(el, frame);

      if (!ctx) return projectionFailure();

      marks.current = paint(ctx, frame, model, state, labels, slots, hint?.point, {
        style,
        glaze,
        links,
        surface:
          override ??
          (lifted && needsCeramic
            ? (ceramic?.artwork(state, i18n.language, sections.current) ?? pendingKiln)
            : petals.surface),
        paperTile,
        relief,
        draft: moving || !!drag.current?.moved,
      });
      const stage = el.parentElement!;

      if (ceramic) stage.dataset.surface = 'kiln-freckles';
      else if (paperTile) stage.dataset.surface = 'veined-paper';
      else if (!lifted && petals.ready) stage.dataset.surface = 'painted-petals';
      else delete stage.dataset.surface;

      stage.dataset.links = String(frame.lift && links ? links.pairs.length : 0);
      stage.dataset.points = String(marks.current.length);
      stage.dataset.labels = String(marks.current.filter((m) => m.label).length);

      if (hint && tip.current) {
        positionHint(tip.current, hint, frame);
      }
    } catch {
      if ((relief || ceramic) && tower) towerFailed();
      else projectionFailure();
    }
  });

  function find(e: PointerEvent<HTMLCanvasElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const at = { x: e.clientX - box.left, y: e.clientY - box.top };
    const touch = e.pointerType === 'touch';
    const mark = hitTest(marks.current, at, selection, tower, touch, ceramic?.visible);

    return mark && { ...at, point: mark.point, touch, context, selection };
  }

  function down(e: PointerEvent<HTMLCanvasElement>) {
    // Let the browser own a pinch before its first move can rotate the tower.
    if (e.pointerType === 'touch' && !e.isPrimary) {
      const press = drag.current;
      drag.current = null;

      if (press && e.currentTarget.hasPointerCapture(press.id)) {
        e.currentTarget.releasePointerCapture(press.id);
      }

      return;
    }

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

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    if (Math.hypot(dx, dy) >= dragThreshold) start.moved = true;

    if (tower && start.moved) {
      orient({
        ...camera,
        azimuth: start.azimuth + dx * 0.011,
        tilt: clampTilt(start.tilt + dy * 0.006),
      });
    }
  }

  function release(e: PointerEvent<HTMLCanvasElement>) {
    const start = drag.current;

    if (!start || e.pointerId !== start.id) return;

    drag.current = null;

    if (relief && start.moved) orient({ ...camera });

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (
      moving ||
      e.type !== 'pointerup' ||
      start.moved ||
      Math.hypot(e.clientX - start.x, e.clientY - start.y) >= dragThreshold
    ) {
      return;
    }

    const target = find(e);

    if (!target) return;

    show({ ...target, tapped: true });
    dispatch({ type: 'select', selection: { kind: 'aroma', id: target.point.id } });
  }

  return {
    ...profile,
    sections,
    face,
    layer,
    showLayer,
    t,
    tower,
    help,
    frame,
    slots,
    canvas,
    tip,
    hint,
    show,
    camera,
    act,
    minZoom,
    maxZoom,
    pointer: { down, move, release },
  };
}
