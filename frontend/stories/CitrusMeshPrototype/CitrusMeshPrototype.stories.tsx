import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Checkbox } from '@/design-system';
import { cameraLabels } from '@/design-system/labels/profile';
import { InfusionMarkers } from '@/design-system/organisms/ProfileScene/InfusionMarkers';
import stage from '@/design-system/organisms/ProfileScene/ProfileScene.module.css';
import { levels } from '@/design-system/profile/projection/annotations';
import { paint } from '@/design-system/profile/projection/paint';
import { citrusCamera, projection, stops } from '@/design-system/profile/projection/projection';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import controls from '@/design-system/styles/profileControls.module.css';
import { ProfileDisk } from '@/design-system/wheels/rendering/ProfileDisk';
import { sceneGeometry, sceneLabels } from '@/design-system/wheels/rendering/scene';
import { glazedCup as data } from '@stories/profile/glazedCup';
import { profileState } from '@stories/profile/profileFixtures';

const appearance = { style: 'citrus', face: 'citrus' } as const;
const geometry = sceneGeometry({ data, ...appearance });
const petals = { ...geometry, washes: [] };
const selected = data.groups.flatMap(({ picks }) => picks);

function MeshPreview() {
  const { t, i18n } = useTranslation();
  const labels = cameraLabels(t);
  const [mesh, setMesh] = useState(false);
  const [names, setNames] = useState(true);
  const [infusions, setInfusions] = useState(true);
  const [group, setGroup] = useState<number>();
  const [bounds, resize] = useState<DOMRectReadOnly>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = {
    ...profileState,
    names,
    infusions,
    selection: group ? ({ kind: 'group', number: group } as const) : profileState.selection,
  };
  const frame =
    bounds &&
    projection(
      bounds,
      undefined,
      citrusCamera,
      stops.tower,
      state,
      geometry.planes.at(-1)?.height ?? 0,
      geometry.planes.length,
      'citrus',
    );
  const slots = frame && infusions ? levels(frame, geometry.planes, names) : [];

  useLayoutEffect(() => {
    const element = canvas.current;

    if (!element) return;

    const observer = new ResizeObserver(() => resize(element.getBoundingClientRect()));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext('2d');

    if (!element || !ctx || !frame) return;

    const ratio = window.devicePixelRatio;
    element.width = Math.round(frame.width * ratio);
    element.height = Math.round(frame.height * ratio);
    ctx.scale(ratio, ratio);
    paint(
      ctx,
      frame,
      mesh ? geometry : petals,
      state,
      sceneLabels(geometry, i18n.language, 'citrus'),
      slots,
      undefined,
      appearance,
    );
  });

  const toggleNames = (event: React.ChangeEvent<HTMLInputElement>) =>
    setNames(event.target.checked);
  const toggleInfusions = (event: React.ChangeEvent<HTMLInputElement>) =>
    setInfusions(event.target.checked);
  const toggleMesh = (event: React.ChangeEvent<HTMLInputElement>) => setMesh(event.target.checked);
  const selectGroup = (number: number) => setGroup(number === group ? undefined : number);
  const meshLabel = i18n.language === 'ua' ? 'Сітка' : i18n.language === 'cs' ? 'Síť' : 'Mesh';
  return (
    <AppearanceContext.Provider value={appearance}>
      <main
        className={stage.scene}
        style={{ maxWidth: 820, height: 'min(100dvh, 760px)', marginInline: 'auto' }}
      >
        <div className={stage.stage} data-ready="3d">
          {frame && <ProfileDisk frame={frame} data={data} names={names} selected={selected} />}
          <canvas ref={canvas} role="img" aria-label={t('profile.towerTitle')} />
          {slots.length > 0 && (
            <InfusionMarkers
              slots={slots}
              group={group}
              selection={state.selection}
              planes={geometry.planes}
              onSelect={selectGroup}
            />
          )}
        </div>
        <div className={controls.camera} role="group" aria-label={labels.camera}>
          <div className={controls.toggles} style={{ marginInlineStart: 'auto' }}>
            <label>
              <Checkbox checked={names} onChange={toggleNames} />
              {labels.names}
            </label>
            <label>
              <Checkbox checked={infusions} onChange={toggleInfusions} />
              {labels.infusions}
            </label>
            <label>
              <Checkbox checked={mesh} onChange={toggleMesh} />
              {meshLabel}
            </label>
          </div>
        </div>
      </main>
    </AppearanceContext.Provider>
  );
}

const meta = {
  title: 'Tea views/Citrus mesh',
  component: MeshPreview,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof MeshPreview>;
export default meta;
export const InlineCheckbox: StoryObj<typeof meta> = {};
