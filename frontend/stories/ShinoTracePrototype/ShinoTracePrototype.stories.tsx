// Three surface finishes on the same six infusions, with the same camera and glaze.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useEffect, useReducer, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Select } from '@/design-system';
import ProfileScene from '@/design-system/organisms/ProfileScene/ProfileScene';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { loadEnamel } from '@/design-system/wheels/designs/Shino/enamel';
import { sceneGeometry } from '@/design-system/wheels/rendering/scene';
import type { ProfileEvent, ProfileState } from '@/shared/types/profile';
import { shinoData } from '@stories/profile/shino';
import type { Finish } from '@stories/ShinoTracePrototype/glaze';
import type { firedCup } from '@stories/ShinoTracePrototype/surface';
import s from '@stories/ShinoTracePrototype/Study.module.css';

const model = sceneGeometry({ data: shinoData, style: 'shino' });
const ids = new Set(model.planes.flatMap((plane) => plane.points.map((p) => p.id)));
const aromas = model.outer.filter((leaf) => ids.has(leaf.id));
const emptySurface = () => () => {};
const initial: ProfileState = {
  view: 'tower',
  panel: 'table',
  selection: { kind: 'all' },
  names: false,
  infusions: false,
};
const labels = {
  en: ['Track aroma', 'Off', 'The glazed cup could not be displayed.'],
  ua: ['Відстежити аромат', 'Вимкнено', 'Не вдалося відобразити глазуровану чашу.'],
  cs: ['Sledovat aroma', 'Vypnuto', 'Glazovaný šálek se nepodařilo zobrazit.'],
};

function Study({ finish }: { finish: Finish }) {
  const { i18n } = useTranslation();
  const words = labels[i18n.language === 'ua' ? 'ua' : i18n.language === 'cs' ? 'cs' : 'en'];
  const [id, select] = useState('almond');
  const [state, set] = useState(initial);
  const [piece, load] = useState<ReturnType<typeof firedCup>>();
  const [failed, fail] = useState(false);
  const [, redraw] = useReducer((n) => n + 1, 0);
  useEffect(() => {
    let active = true;
    let cup: ReturnType<typeof firedCup>;
    const unavailable = () => {
      if (active) fail(true);
    };
    void Promise.all([loadEnamel(), import('@stories/ShinoTracePrototype/surface')])
      .then(([enamel, { firedCup }]) => {
        if (!active) return;

        if (!enamel) return unavailable();

        cup = firedCup(model, enamel.tile, finish, redraw, unavailable);
        load(cup);
      })
      .catch(unavailable);
    return () => {
      active = false;
      cup?.dispose();
    };
  }, [finish]);
  function dispatch(event: ProfileEvent) {
    if (event.type === 'select') {
      select(
        event.selection.kind === 'aroma' && event.selection.id !== id ? event.selection.id : '',
      );
    }

    if (event.type === 'names' || event.type === 'infusions') {
      set({ ...state, [event.type]: !state[event.type] });
    }
  }
  const occurrences = model.planes.filter((plane) => plane.points.some((point) => point.id === id));
  const options = aromas.map((leaf) => (
    <option key={leaf.id} value={leaf.id}>
      {leaf.label(i18n.language)}
    </option>
  ));
  const infusionNumbers = occurrences.map((plane) => plane.number).join(' · ');
  function changeAroma(event: React.ChangeEvent<HTMLSelectElement>) {
    select(event.target.value);
  }
  return (
    <main className={s.study}>
      <div className={s.tools}>
        <label>
          {words[0]}
          <Select value={id} onChange={changeAroma}>
            <option value="">{words[1]}</option>
            {options}
          </Select>
        </label>
        <output>{infusionNumbers}</output>
      </div>
      {failed ? (
        <Alert>{words[2]}</Alert>
      ) : (
        <AppearanceContext.Provider
          value={{ style: 'shino', surface: piece?.artwork(id, i18n.language) ?? emptySurface }}
        >
          <div className={s.stage} data-fired={Boolean(piece)}>
            <ProfileScene data={shinoData} state={state} dispatch={dispatch} />
          </div>
        </AppearanceContext.Provider>
      )}
    </main>
  );
}
const meta = {
  title: 'Tea views/Shino glaze traces',
  component: Study,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Study>;
export default meta;
type Story = StoryObj<typeof meta>;
export const A: Story = { name: 'A · Iron seam', args: { finish: 'seam' } };
export const B: Story = { name: 'B · Speckled trail', args: { finish: 'beads' } };
export const C: Story = { name: 'C · Glaze run', args: { finish: 'run' } };
