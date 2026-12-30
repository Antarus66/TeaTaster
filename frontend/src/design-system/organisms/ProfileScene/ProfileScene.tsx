import { ShinoSections } from '@/design-system/wheels/designs/Shino/profile/sections';
import { useMistModule } from '@/design-system/wheels/designs/CloudyMountains/profile/useMistModule';
import { useAppearance } from '@/design-system/profile/styles/appearance';
import { surfaceOpacity } from '@/design-system/wheels/designs/GlazedCup/profile/draw';
import { useTowerModule } from '@/design-system/wheels/designs/GlazedCup/profile/useTower';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { SceneProps } from '@/shared/types/profile';

import { useStage, type StageProps } from '@/design-system/organisms/ProfileScene/useStage';
import { Alert, Button, CameraControls, Text } from '@/design-system';
import { cameraLabels, occurrenceLabel } from '@/design-system/labels/profile';
import { ProfileDisk } from '@/design-system/wheels/rendering/ProfileDisk';
import { PlanInfusions } from '@/design-system/organisms/ProfileScene/PlanInfusions/PlanInfusions';
import { InfusionMarkers } from '@/design-system/organisms/ProfileScene/InfusionMarkers';
import { useMotion } from '@/design-system/organisms/ProfileScene/useMotion';

import s from '@/design-system/organisms/ProfileScene/ProfileScene.module.css';

function Stage(props: StageProps) {
  const { data, state, dispatch, moving, zoom } = props;
  const { style } = useAppearance();
  const { view, selection } = state;
  const { canvas, tip, layer, ...stage } = useStage(props);
  const { t, tower, frame, hint, show, slots, act } = stage;

  const infusion = stage.group ? data.groups.find((g) => g.number === stage.group) : undefined;
  const toggle = (type: 'names' | 'infusions' | 'mesh') => ({
    checked: state[type] ?? false,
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

  const plan = view === 'profile';
  const groups = data.groups.filter(({ number, picks }) => number && picks.length);
  const showColumn = plan && data.tracking && state.infusions && !moving && groups.length > 0;
  const showAll = () => {
    show(undefined);
    dispatch({ type: 'select', selection: { kind: 'all' } });
  };

  const zoomIn = () => act('+');

  const zoomOut = () => act('-');

  const resetCamera = () => act('Home');

  return (
    <div className={s.scene} data-column={showColumn} inert={moving}>
      <div
        className={s.stage}
        data-ready={moving || !frame ? 'moving' : tower ? '3d' : '2d'}
        data-unfold={frame?.unfold.toFixed(3)}
        data-lift={frame?.lift.toFixed(3)}
        data-zoom={zoom.toFixed(2)}
        data-angle={stage.camera.azimuth.toFixed(2)}
      >
        {frame && data.tree && (
          <ShinoSections.Provider value={stage.sections}>
            <ProfileDisk
              frame={frame}
              data={data}
              names={state.names}
              selected={stage.selected}
              infusion={infusion}
            />
          </ShinoSections.Provider>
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
            onAll={showAll}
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
      {showColumn && (
        <PlanInfusions
          groups={groups}
          selection={selection}
          onSelect={selectLevel}
          onAll={showAll}
        />
      )}
      {view !== 'wheel' && (
        <div className={s.controls}>
          <CameraControls
            labels={cameraLabels(t)}
            disabled={moving}
            summary={stage.summary}
            plan={plan}
            mesh={tower && style === 'citrus' ? toggle('mesh') : undefined}
            names={plan ? undefined : toggle('names')}
            infusions={data.tracking ? toggle('infusions') : undefined}
            onZoomIn={zoomIn}
            onZoomOut={zoomOut}
            onReset={resetCamera}
            zoomInDisabled={zoom >= stage.maxZoom}
            zoomOutDisabled={zoom <= stage.minZoom}
          />
        </div>
      )}
    </div>
  );
}

export default function ProfileScene(props: SceneProps) {
  const { t } = useTranslation();
  const { face, style } = useAppearance();
  const { tree } = props.data;
  const [failure, setFailure] = useState<{ tree: typeof tree; tower: boolean }>();
  const fail = useCallback(() => setFailure({ tree, tower: false }), [tree]);
  const towerFailed = useCallback(() => setFailure({ tree, tower: true }), [tree]);
  const tower = props.state.view === 'tower';
  const flowing = face === 'flowing';
  const clouds = style === 'cloudy-mountains';
  const failed = failure?.tree === tree && (!failure.tower || tower);
  const unavailable = !tree || failed;
  const factory = useTowerModule(flowing && tower && !unavailable, towerFailed);
  const relief = useMistModule(clouds && tower && !unavailable, towerFailed);
  const waiting = (flowing && !factory) || (clouds && !relief);
  const motion = useMotion(props, unavailable, tower && (waiting || (!!failure?.tower && failed)));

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

  return (
    <Stage
      {...props}
      {...motion}
      failed={fail}
      factory={factory}
      createRelief={clouds ? relief : undefined}
      towerFailed={towerFailed}
    />
  );
}
