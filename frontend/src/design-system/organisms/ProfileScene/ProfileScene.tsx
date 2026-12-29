import { useAppearance } from '@/design-system/profile/styles/appearance';
import { surfaceOpacity } from '@/design-system/wheels/designs/GlazedCup/profile/draw';
import { useTowerModule } from '@/design-system/wheels/designs/GlazedCup/profile/useTower';
import { memo, useCallback, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';

import type { SceneProps } from '@/shared/types/profile';

import { useStage, type StageProps } from '@/design-system/organisms/ProfileScene/useStage';
import { Alert, Button, CameraControls, Text } from '@/design-system';
import { cameraLabels, occurrenceLabel } from '@/design-system/labels/profile';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { InfusionMarkers } from '@/design-system/organisms/ProfileScene/InfusionMarkers';
import type { Projection } from '@/design-system/profile/projection/projection';
import { useMotion } from '@/design-system/organisms/ProfileScene/useMotion';

import s from '@/design-system/organisms/ProfileScene/ProfileScene.module.css';

const Disk = memo(AromaCircle);
type DiskStyle = CSSProperties & {
  '--unfold': number;
  '--lift': number;
  '--inner-opacity': number;
};

function diskStyle(frame: Projection): DiskStyle {
  return {
    transform: 'matrix(' + frame.matrix.join(',') + ')',
    '--unfold': frame.unfold,
    '--lift': frame.lift,
    '--inner-opacity': Math.max(0, 1 - frame.unfold * 2),
  };
}

function Stage(props: StageProps) {
  const { data, state, dispatch, moving, zoom } = props;
  const { view, selection } = state;
  const { canvas, tip, layer, ...stage } = useStage(props);
  const { t, tower, frame, hint, show, slots, act } = stage;

  const infusion = stage.group ? data.groups.find((g) => g.number === stage.group) : undefined;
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
        data-angle={stage.camera.azimuth.toFixed(2)}
      >
        {frame && data.tree && (
          <div
            className={s.disk}
            data-names={state.names}
            aria-hidden="true"
            inert
            style={diskStyle(frame)}
          >
            <Disk
              width={1060}
              aromaTree={data.tree}
              selected={stage.selected}
              face={stage.face}
              fanOpening={frame.fanOpening}
              projection
              infusion={infusion}
            />
          </div>
        )}
        <span hidden id={stage.help}>
          {t(tower ? 'profile.towerHelp' : 'profile.planHelp')}
        </span>
        {stage.showLayer && frame && (
          <canvas
            ref={layer}
            className={s.glaze}
            aria-hidden="true"
            style={{ opacity: surfaceOpacity(frame) }}
          />
        )}
        <canvas
          ref={canvas}
          tabIndex={moving ? -1 : 0}
          role="img"
          aria-label={t(tower ? 'profile.towerTitle' : 'profile.plan') + ' · ' + stage.summary}
          aria-describedby={stage.help}
          onKeyDown={handleKeyDown}
          style={{ cursor: hint ? 'pointer' : tower ? 'grab' : 'crosshair' }}
          onPointerDown={stage.pointer.down}
          onPointerMove={stage.pointer.move}
          onPointerUp={stage.pointer.release}
          onLostPointerCapture={stage.pointer.release}
          onPointerCancel={stage.pointer.release}
          onPointerLeave={hidePointerHint}
        />
        {tower && frame && !moving && props.guidance && (
          <Text role="status" aria-live="polite" className={s.guidance}>
            {t(props.guidance)}
          </Text>
        )}
        {slots.length > 0 && (
          <InfusionMarkers
            slots={slots}
            group={stage.group}
            selection={selection}
            planes={stage.model.planes}
            onSelect={selectLevel}
          />
        )}
        {hint && !moving && (
          <output ref={tip} className={s.hint}>
            {occurrenceLabel(
              t,
              stage.labels.get(hint.point.id)?.name ?? '',
              hint.point.number,
              hint.point.recorded,
            )}
          </output>
        )}
        {stage.empty && !moving && (
          <div className={s.empty}>
            <Text>{t('profile.empty')}</Text>
          </div>
        )}
      </div>
      {view !== 'wheel' && (
        <CameraControls
          labels={cameraLabels(t)}
          disabled={moving}
          summary={stage.summary}
          names={tower ? toggle('names') : undefined}
          infusions={tower && data.tracking ? toggle('infusions') : undefined}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          onReset={resetCamera}
          zoomInDisabled={zoom >= stage.maxZoom}
          zoomOutDisabled={zoom <= stage.minZoom}
        />
      )}
    </div>
  );
}

export default function ProfileScene(props: SceneProps) {
  const { t } = useTranslation();
  const { face } = useAppearance();
  const { tree } = props.data;
  const [failure, setFailure] = useState<{ tree: typeof tree; tower: boolean }>();
  const fail = useCallback(() => setFailure({ tree, tower: false }), [tree]);
  const towerFailed = useCallback(() => setFailure({ tree, tower: true }), [tree]);
  const tower = face === 'flowing' && props.state.view === 'tower';
  const failed = failure?.tree === tree && (!failure.tower || tower);
  const unavailable = !tree || failed;
  const factory = useTowerModule(tower && !unavailable, towerFailed);
  const motion = useMotion(props, unavailable, tower && (!factory || failed));

  if (props.state.view === 'wheel' && (!motion.moving || unavailable)) return null;

  if (unavailable) {
    const retry = () => setFailure(undefined);

    return (
      <div className={s.fallback}>
        <Alert>{t('profile.unavailable')}</Alert>
        {failed && <Button onClick={retry}>{t('ui.retry')}</Button>}
      </div>
    );
  }

  return <Stage {...props} {...motion} failed={fail} factory={factory} towerFailed={towerFailed} />;
}
