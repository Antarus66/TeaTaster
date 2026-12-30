// Disposable silhouette comparison. Keep the observations and camera fixed between shapes.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useEffect, useId, useReducer, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Select, Tabs, TabPanel } from '@/design-system';
import ProfilePanel from '@/design-system/organisms/ProfilePanel/ProfilePanel';
import ProfileScene from '@/design-system/organisms/ProfileScene/ProfileScene';
import w from '@/design-system/organisms/ProfileWorkspace/ProfileWorkspace.module.css';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { sceneGeometry } from '@/design-system/wheels/rendering/scene';
import { repeated } from '@/shared/models/profile';
import type { ProfileEvent, ProfileState } from '@/shared/types/profile';
import { openCupSamples, shinoData } from '@stories/profile/shino';
import { profileState } from '@stories/profile/profileFixtures';
import type { createKiln } from '@stories/ShinoContourPrototype/surface';
import s from '@stories/ShinoContourPrototype/Study.module.css';

const samples = [openCupSamples.oneSide, openCupSamples.turning, openCupSamples.oneNote, shinoData];
const models = samples.map((data) => sceneGeometry({ style: 'shino', data }));
const initial: ProfileState = { ...profileState, view: 'tower', names: false };
type Variant = 'B' | 'current';
const copy = {
  en: ['Current', 'One side', 'Turning', 'Single note', 'Sample', 'Contour', 'Tasting'],
  ua: ['Зараз', 'Один бік', 'Поворот', 'Одна нота', 'Зразок', 'Контур', 'Дегустація'],
  cs: ['Nyní', 'Jedna strana', 'Otáčení', 'Jeden tón', 'Ukázka', 'Obrys', 'Degustace'],
};

const pending = () => () => {};
function Study() {
  const { i18n } = useTranslation();
  const words = copy[i18n.language === 'ua' ? 'ua' : i18n.language === 'cs' ? 'cs' : 'en'];
  const [choice, choose] = useState<Variant>('B');
  const [index, show] = useState(0);
  const [state, set] = useState(initial);
  const [loaded, load] = useState<{
    piece: ReturnType<typeof createKiln>;
    index: number;
  }>();
  const [, draw] = useReducer((n) => n + 1, 0);
  const id = useId();
  const data = samples[index];
  useEffect(() => {
    if (choice === 'current') return;

    let active = true;
    let piece: ReturnType<typeof createKiln>;
    void import('@stories/ShinoContourPrototype/surface').then(({ createKiln }) => {
      if (!active) return;

      piece = createKiln(models[index], draw, () => load(undefined));
      load({ piece, index });
    });
    return () => {
      active = false;
      piece?.dispose();
    };
  }, [choice, index]);
  function dispatch(event: ProfileEvent) {
    if (event.type === 'select') {
      set({
        ...state,
        selection: repeated(state.selection, event.selection) ? { kind: 'all' } : event.selection,
      });
    }

    if (event.type === 'names' || event.type === 'infusions') {
      set({ ...state, [event.type]: !state[event.type] });
    }

    if (event.type === 'panel') set({ ...state, panel: event.panel });
  }
  const kiln = choice === 'B' && loaded?.index === index ? loaded.piece : undefined;
  const surface =
    choice === 'current' ? undefined : (kiln?.artwork(state, i18n.language, null) ?? pending);
  const items = (['current', 'B'] as const).map((value) => ({
    value,
    label: value === 'current' ? words[0] : value,
  }));
  const options = samples.map((_, i) => (
    <option key={i} value={i}>
      {words[i + 1]}
    </option>
  ));
  function changeSample(e: React.ChangeEvent<HTMLSelectElement>) {
    show(Number(e.target.value));
    set(initial);
  }
  return (
    <main className={s.study}>
      <div className={s.tools}>
        <Tabs<Variant>
          id={id}
          placement="panel"
          label={words[5]}
          items={items}
          value={choice}
          onChange={choose}
        />
        <Select aria-label={words[6]} value={index} onChange={changeSample}>
          {options}
        </Select>
      </div>
      <TabPanel id={id} value={choice} className={w.view}>
        <AppearanceContext.Provider value={{ style: 'shino', surface }}>
          <div className={w.projection}>
            <div className={w.scene} data-custom={kiln ? choice : undefined}>
              <ProfileScene data={data} state={state} dispatch={dispatch} />
            </div>
            <div className={w.panel}>
              <ProfilePanel
                data={data}
                state={state}
                dispatch={dispatch}
                mode="review"
                title={index === 3 ? 'Tieguanyin' : words[index + 1]}
              />
            </div>
          </div>
        </AppearanceContext.Provider>
      </TabPanel>
    </main>
  );
}
const meta = {
  title: 'Tea views/Shino contours',
  component: Study,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Study>;
export default meta;
type Story = StoryObj<typeof meta>;
export const B: Story = { name: 'B · Soft shoulders' };
