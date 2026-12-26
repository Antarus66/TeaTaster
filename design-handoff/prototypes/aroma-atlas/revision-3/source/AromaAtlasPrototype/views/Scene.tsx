import { useLayoutEffect, useCallback, useState, type KeyboardEvent } from 'react';
import type { ProfileProps } from '@/shared/types/profile';
import { Alert, CameraControls, Text } from '@/design-system';
import { cameraLabels, occurrenceLabel } from '@/design-system/labels/profile';
import { InfusionMarkers } from '@/design-system/organisms/ProfileScene/InfusionMarkers';
import { useMotion } from '@/design-system/organisms/ProfileScene/useMotion';
import { useStage } from '@/design-system/organisms/ProfileScene/useStage';
import { ease, clamp, stops } from '@/design-system/profile/projection/projection';
import base from '@/design-system/organisms/ProfileScene/ProfileScene.module.css';
import type { Plate } from '@stories/AromaAtlasPrototype/atlas';
import type { Chart } from '@stories/AromaAtlasPrototype/Common';
import { Disk } from '@stories/AromaAtlasPrototype/views/Disk';
import { Brush } from '@stories/AromaAtlasPrototype/views/evolution/brush';
import { paintStudy, type Variation } from '@stories/AromaAtlasPrototype/views/evolution/paint';
import s from '@stories/AromaAtlasPrototype/Study.module.css';

type Props = ProfileProps & {
  plate: Plate;
  title: string;
  chart: Omit<Chart, 'open'>;
  legend: string;
  variant?: Variation;
};

// Leave the first part of the production transition for opening the printed plate.
// From the handoff onwards the real stage owns the chart and its camera.
const opening = 360;
export function Scene({ chart, plate, title, legend, variant, ...props }: Props) {
  const { dispatch, state } = props;
  const [error, setError] = useState(false);
  const failed = useCallback(() => setError(true), []);
  const motion = useMotion(props, error);
  const { moving, zoom } = motion;
  const open = ease(clamp(motion.time / opening));
  const time =
    motion.time >= stops.profile
      ? motion.time
      : stops.profile * clamp((motion.time - opening) / (stops.profile - opening));
  const stage = useStage({ ...props, ...motion, time, failed });
  const { frame, slots, canvas, tip, act, hint, show, t, tower, pointer } = stage;
  useLayoutEffect(() => {
    if (!variant || !frame || frame.lift <= 0.06 || !frame.width || !frame.height) return;

    const ctx = canvas.current?.getContext('2d');

    if (!ctx) return;

    const brush = new Brush(
      ctx,
      frame,
      stage.camera.azimuth * frame.lift,
      state.selection,
      stage.model.planes,
      chart.families,
    );
    paintStudy(brush, plate, variant, state, stage.labels, slots, hint?.point);
  });
  const wheel = state.view === 'wheel';
  const plateRow = props.data.groups.find((g) => g.number === stage.group);
  const ready = wheel && !moving;
  const keys = (event: KeyboardEvent<HTMLCanvasElement>) => {
    if (event.metaKey || event.ctrlKey || event.altKey || moving || wheel) return;

    if (
      ['+', '-', '=', 'Home', 'Escape'].includes(event.key) ||
      (tower && event.key.startsWith('Arrow'))
    ) {
      event.preventDefault();
      act(event.key);
    }
  };
  const leave = () => {
    if (!hint?.touch) show(undefined);
  };
  const level = (number: number) => {
    show(undefined);
    dispatch({ type: 'select', selection: { kind: 'group', number } });
  };
  const toggle = (type: 'names' | 'infusions') => ({
    checked: state[type],
    onChange: () => dispatch({ type }),
  });
  const zoomIn = () => act('+');
  const zoomOut = () => act('-');
  const reset = () => act('Home');
  const label = t(tower ? 'profile.towerTitle' : 'profile.plan') + ' · ' + stage.summary;
  const view = moving || !frame ? 'moving' : wheel ? 'wheel' : tower ? '3d' : '2d';

  if (error) return <Alert>{t('profile.unavailable')}</Alert>;

  return (
    <div className={base.scene} inert={moving}>
      <div
        className={base.stage}
        data-ready={view}
        data-unfold={frame?.unfold.toFixed(3)}
        data-lift={frame?.lift.toFixed(3)}
        data-open={open.toFixed(3)}
        data-zoom={zoom.toFixed(2)}
        data-angle={stage.camera.azimuth.toFixed(2)}
      >
        {frame && (
          <div
            className={base.disk + ' ' + s.art}
            aria-hidden={!ready}
            inert={!ready}
            style={{
              transform: 'matrix(' + frame.matrix.join(',') + ')',
              pointerEvents: ready ? 'auto' : 'none',
            }}
          >
            <Disk
              {...chart}
              plate={plate}
              title={title}
              open={open}
              row={plateRow}
              picks={open ? stage.selected : chart.picks}
            />
          </div>
        )}
        <span hidden id={stage.help}>
          {t(tower ? 'profile.towerHelp' : 'profile.planHelp')}
        </span>
        <canvas
          ref={canvas}
          tabIndex={wheel || moving ? -1 : 0}
          role="img"
          aria-hidden={wheel}
          aria-label={label}
          aria-describedby={stage.help}
          style={{
            pointerEvents: wheel ? 'none' : 'auto',
            cursor: hint ? 'pointer' : tower ? 'grab' : 'crosshair',
          }}
          onKeyDown={keys}
          onPointerDown={pointer.down}
          onPointerMove={pointer.move}
          onPointerUp={pointer.release}
          onPointerCancel={pointer.release}
          onLostPointerCapture={pointer.release}
          onPointerLeave={leave}
        />
        {slots.length > 0 && (
          <InfusionMarkers
            slots={slots}
            group={stage.group}
            selection={state.selection}
            planes={stage.model.planes}
            onSelect={level}
          />
        )}
        {hint && !wheel && !moving && (
          <output ref={tip} className={base.hint}>
            {occurrenceLabel(
              t,
              stage.labels.get(hint.point.id)?.name ?? '',
              hint.point.number,
              hint.point.recorded,
            )}
          </output>
        )}
        {stage.empty && !wheel && !moving && (
          <div className={base.empty}>
            <Text>{t('profile.empty')}</Text>
          </div>
        )}
      </div>
      {wheel ? (
        <div className={s.legend}>{legend}</div>
      ) : (
        <CameraControls
          labels={cameraLabels(t)}
          disabled={moving}
          summary={stage.summary}
          names={tower ? toggle('names') : undefined}
          infusions={tower ? toggle('infusions') : undefined}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          onReset={reset}
          zoomInDisabled={zoom >= stage.maxZoom}
          zoomOutDisabled={zoom <= stage.minZoom}
        />
      )}
    </div>
  );
}
