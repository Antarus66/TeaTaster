import { memo, useCallback, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';

import type { SceneProps } from '@/domain/profile';

import { useStage, type StageProps } from '@/design-system/organisms/ProfileScene/useStage';
import { Alert, Button, CameraControls, Text } from '@/design-system';
import { cameraLabels, occurrenceLabel } from '@/design-system/labels/profile';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { InfusionMarkers } from '@/design-system/organisms/ProfileScene/InfusionMarkers';
import type { Projection } from '@/design-system/profile/projection/projection';
import { useMotion } from '@/design-system/organisms/ProfileScene/useMotion';

import s from '@/design-system/organisms/ProfileScene/ProfileScene.module.css';

const Disk = memo(AromaCircle);
type DiskStyle = CSSProperties & { '--unfold': number; '--inner-opacity': number };

function diskStyle(frame: Projection): DiskStyle {
  return {
    transform: 'matrix(' + frame.matrix.join(',') + ')',
    '--unfold': frame.unfold,
    '--inner-opacity': Math.max(0, 1 - frame.unfold * 2),
  };
}

function Stage(props: StageProps) {
  const { data, state, dispatch, moving, zoom } = props;
  const {
    minZoom,
    maxZoom,
    t,
    view,
    selection,
    group,
    camera,
    frame,
    selected,
    tower,
    help,
    canvas,
    summary,
    hint,
    act,
    down,
    move,
    release,
    show,
    slots,
    model,
    tip,
    labels,
    empty,
  } = useStage(props);

  const toggle = (type: 'names' | 'infusions') => ({
    checked: state[type],
    onChange: () => dispatch({ type }),
  });

  const handleKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey || moving) return;

    if (['+', '-', '=', 'Home', 'Escape'].includes(e.key) || (tower && e.key.startsWith('Arrow'))) {
      e.preventDefault();
      act(e.key);
    }
  };

  const hidePointerHint = () => {
    if (!hint?.touch) show(undefined);
  };

  const selectLevel = (number: number) => {
    show(undefined);
    dispatch({ type: 'select', selection: { kind: 'group', number } });
  };

  const zoomIn = () => act('+');

  const zoomOut = () => act('-');

  const resetCamera = () => act('Home');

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
          <div className={s.disk} aria-hidden="true" inert style={diskStyle(frame)}>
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
          onKeyDown={handleKeyDown}
          style={{ cursor: hint ? 'pointer' : tower ? 'grab' : 'crosshair' }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={release}
          onLostPointerCapture={release}
          onPointerCancel={release}
          onPointerLeave={hidePointerHint}
        />
        {slots.length > 0 && (
          <InfusionMarkers
            slots={slots}
            group={group}
            selection={selection}
            model={model}
            onSelect={selectLevel}
          />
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
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          onReset={resetCamera}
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

  if (unavailable) {
    const retry = () => setFailed(false);

    return (
      <div className={s.fallback}>
        <Alert>{t('profile.unavailable')}</Alert>
        {failed && <Button onClick={retry}>{t('ui.retry')}</Button>}
      </div>
    );
  }

  return <Stage {...props} {...motion} failed={fail} />;
}
