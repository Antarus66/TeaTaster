import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, CameraControls, Checkbox, Heading, Text } from '@/design-system';
import { cameraLabels } from '@/design-system/labels/profile';
import { InfusionMarkers } from '@/design-system/organisms/ProfileScene/InfusionMarkers';
import {
  prepareCanvas,
  useStageBounds,
  useStageModel,
} from '@/design-system/organisms/ProfileScene/useStage';
import { levels } from '@/design-system/profile/projection/annotations';
import { paint } from '@/design-system/profile/projection/paint';
import { clamp, projection, stops } from '@/design-system/profile/projection/projection';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { layers } from '@/design-system/wheels/designs/CloudyMountains/profile/model';
import { ProfileDisk } from '@/design-system/wheels/rendering/ProfileDisk';
import type { ProfileState } from '@/shared/types/profile';
import { glazedCup } from '@stories/profile/glazedCup';
import { profileState } from '@stories/profile/profileFixtures';
import type { Finish } from '@stories/MistRotationPrototype/material';
import { createClouds } from '@stories/MistRotationPrototype/renderer';
import { useOrbit } from '@stories/MistRotationPrototype/useOrbit';
import scene from '@/design-system/organisms/ProfileScene/ProfileScene.module.css';
import s from '@stories/MistRotationPrototype/MistRotation.module.css';

const appearance = { style: 'cloudy-mountains', face: 'cloudy-mountains' } as const;
const copy = {
  en: {
    ink: 'Ink rim',
    mist: 'Soft mist',
    wash: 'Aroma washes',
    angles: ['Top', 'Side', 'Below'],
    dots: 'Points',
  },
  ua: {
    ink: 'Тушевий контур',
    mist: 'М’який туман',
    wash: 'Барви ароматів',
    angles: ['Згори', 'Збоку', 'Знизу'],
    dots: 'Точки',
  },
  cs: {
    ink: 'Tušový obrys',
    mist: 'Jemná mlha',
    wash: 'Barvy vůní',
    angles: ['Shora', 'Z boku', 'Zdola'],
    dots: 'Body',
  },
};
type Props = { finish: Finish };

function Study({ finish }: Props) {
  const { t, i18n } = useTranslation();
  const text = i18n.language === 'ua' ? copy.ua : i18n.language === 'cs' ? copy.cs : copy.en;
  const { camera, tiltTo, handlers, controls } = useOrbit();
  const [dots, setDots] = useState(true);
  const [state, set] = useState<ProfileState>({ ...profileState, view: 'tower', names: false });
  const { selection, names, infusions } = state;
  const { model, labels, selected, group } = useStageModel(
    glazedCup,
    state,
    'review',
    appearance.face,
  );
  const banks = useMemo(() => layers(model, labels, { kind: 'all' }), [model, labels]);
  const [failed, fail] = useState(false);
  const unavailable = useCallback(() => fail(true), []);
  const surface = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<ReturnType<typeof createClouds> | undefined>(undefined);
  const bounds = useStageBounds(overlay, unavailable);
  const frame =
    bounds &&
    projection(
      bounds,
      undefined,
      camera,
      stops.tower,
      state,
      banks.at(-1)?.height ?? 0,
      banks.length,
      appearance.style,
    );
  const slots = frame && infusions ? levels(frame, model.planes, names) : [];

  useLayoutEffect(() => {
    const canvas = surface.current;

    if (!canvas || failed) return;

    canvas.addEventListener('webglcontextlost', unavailable);
    try {
      renderer.current = createClouds(canvas, banks, finish);
    } catch {
      queueMicrotask(unavailable);
    }

    return () => {
      canvas.removeEventListener('webglcontextlost', unavailable);
      renderer.current?.dispose();
      renderer.current = undefined;
    };
  }, [banks, finish, failed, unavailable]);

  useLayoutEffect(() => {
    if (!frame || !overlay.current || !renderer.current) return;

    renderer.current.draw(frame, group);
    const pen = prepareCanvas(overlay.current, frame);

    if (!pen) return queueMicrotask(unavailable);

    const planes = model.planes.filter((plane) => !group || plane.number === group);
    const marks = paint(
      pen,
      frame,
      { ...model, planes: dots ? planes : [] },
      state,
      labels,
      dots ? slots : [],
      undefined,
      appearance,
    );
    overlay.current.dataset.points = String(marks.length);
  });

  function select(number: number) {
    set({ ...state, selection: group === number ? { kind: 'all' } : { kind: 'group', number } });
  }

  const toggleDots = () => {
    setDots(!dots);

    if (dots) set({ ...state, names: false });
  };
  const toggleNames = (checked: boolean) => {
    if (checked) setDots(true);

    set({ ...state, names: checked });
  };
  const toggleInfusions = (checked: boolean) =>
    set({ ...state, infusions: checked, selection: { kind: 'all' } });

  const presets = [Math.PI / 2, 0, -Math.PI / 2].map((tilt, index) => {
    const jump = () => tiltTo(tilt);
    const current = camera.tilt === tilt;
    return (
      <Button
        key={tilt}
        aria-pressed={current}
        variant={current ? 'primary' : 'secondary'}
        onClick={jump}
      >
        {text.angles[index]}
      </Button>
    );
  });

  if (failed) return <Alert>{t('profile.unavailable')}</Alert>;

  return (
    <main className={s.study}>
      <header className={s.header}>
        <Heading level={1} size="card">
          {text[finish]}
        </Heading>
        <div className={s.presets}>
          {presets}
          <label>
            <Checkbox checked={dots} onChange={toggleDots} />
            <Text>{text.dots}</Text>
          </label>
        </div>
      </header>
      <div className={scene.scene}>
        <div
          className={scene.stage}
          data-ready="3d"
          data-finish={finish}
          data-tilt={camera.tilt}
          data-angle={camera.azimuth}
        >
          {frame && (
            <div style={{ opacity: clamp(frame.basis.tilt / 0.18) }}>
              <ProfileDisk frame={frame} data={glazedCup} names={names} selected={selected} />
            </div>
          )}
          <canvas ref={surface} aria-hidden="true" className={scene.glaze} />
          <canvas
            ref={overlay}
            role="img"
            aria-label={t('profile.towerTitle')}
            tabIndex={0}
            {...handlers}
          />
          {slots.length > 0 && (
            <InfusionMarkers
              slots={slots}
              group={group}
              selection={selection}
              planes={model.planes}
              onSelect={select}
            />
          )}
        </div>
        <CameraControls
          labels={cameraLabels(t)}
          {...controls}
          names={{ checked: names, onChange: toggleNames }}
          infusions={{ checked: infusions, onChange: toggleInfusions }}
        />
      </div>
    </main>
  );
}

export function MistRotation(props: Props) {
  return (
    <AppearanceContext.Provider value={appearance}>
      <Study {...props} />
    </AppearanceContext.Provider>
  );
}
