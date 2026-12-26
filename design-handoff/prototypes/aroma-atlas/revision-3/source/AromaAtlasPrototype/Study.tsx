import { useEffect, useId, useMemo, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Select, Surface, Tabs, TabPanel, Button } from '@/design-system';
import ProfilePanel from '@/design-system/organisms/ProfilePanel/ProfilePanel';
import { all, group, repeated } from '@/shared/models/profile';
import type { ProfileEvent, ProfileGroup, ProfileState, View } from '@/shared/types/profile';
import { profileState } from '@stories/profile/profileFixtures';
import {
  editions,
  type Plate,
  sample,
  studyTree,
  vocabulary,
} from '@stories/AromaAtlasPrototype/atlas';
import type { Chart } from '@stories/AromaAtlasPrototype/Common';
import { Scene } from '@stories/AromaAtlasPrototype/views/Scene';
import { Picker } from '@stories/AromaAtlasPrototype/views/Picker';
import { Chooser } from '@stories/AromaAtlasPrototype/views/evolution/Chooser';
import type { Variation } from '@stories/AromaAtlasPrototype/views/evolution/paint';
import s from '@stories/AromaAtlasPrototype/Study.module.css';

const directions: Plate[] = ['A', 'F', 'D', 'G', 'H', 'I'];
type Props = { plate: Plate; initial?: View; standalone?: boolean; variation?: Variation };
export function Study({ plate: entry, variation, initial = 'wheel', standalone = false }: Props) {
  const { t, i18n } = useTranslation();
  const uk = i18n.language === 'ua';
  const book = useMemo(() => vocabulary(uk), [uk]);
  const id = useId();
  const [plate, setPlate] = useState(entry);
  const [variant, setVariant] = useState(variation);
  const [playing, run] = useState(false);
  const changePlate = (event: ChangeEvent<HTMLSelectElement>) => {
    const found = directions.find((value) => value === event.target.value);

    if (found) setPlate(found);
  };
  const changeLanguage = () => {
    void i18n.changeLanguage(uk ? 'en' : 'ua');
  };
  const items = directions.map((value) => (
    <option key={value} value={value}>
      {editions[value][uk ? 1 : 0]}
    </option>
  ));
  const [section, inspect] = useState(1);
  const [current, edit] = useState(3);
  const [groups, save] = useState(sample);
  const [state, set] = useState<ProfileState>({
    ...profileState,
    view: initial,
    names: variation ? false : profileState.names,
    selection: initial === 'tower' ? all : group(3),
  });
  useEffect(() => {
    if (!playing) return;

    const selection = state.selection;
    const number = selection.kind === 'group' ? selection.number : 0;
    const timer = window.setTimeout(() => {
      const final = number === groups.length;
      set((prev) => ({ ...prev, selection: final ? all : group(number + 1) }));

      if (final) run(false);
    }, 1700);
    return () => window.clearTimeout(timer);
  }, [playing, state.selection, groups.length]);
  const play = () => {
    if (!playing) set({ ...state, view: 'tower', names: true, selection: group(1) });

    run(!playing);
  };
  const display = (version: Variation) => {
    setVariant(version);

    if (state.view !== 'tower') set({ ...state, view: 'tower', selection: all });
  };
  const data = useMemo(() => ({ tree: studyTree, tracking: true, groups }), [groups]);
  const title = editions[plate][uk ? 1 : 0];
  const legend = uk
    ? '120 ароматів · 10 смаків і текстур · 12 рис характеру'
    : '120 aromas · 10 tastes and textures · 12 character notes';
  const row = groups[current - 1];
  const update = (changed: ProfileGroup) =>
    save(groups.map((g) => (g.number === changed.number ? changed : g)));
  const toggle = (id: string) => {
    const picks = row.picks.includes(id) ? row.picks.filter((n) => n !== id) : [...row.picks, id];
    const intensities = { ...row.intensities };
    delete intensities[id];
    update({ ...row, picks, intensities });
  };
  const reset = () => {
    save(sample);
    inspect(1);
    edit(3);
  };
  const choose: Chart['choose'] = (note, family) => {
    inspect(family.id);
    toggle(note.id);
  };
  const chart = {
    active: book.families[section] ?? book.families[1],
    families: book.families,
    inspect,
    choose,
    picks: [...row.picks],
  };
  const change = (view: View) => {
    run(false);
    const selection = state.view === 'wheel' || view === 'wheel' ? group(current) : state.selection;
    set({ ...state, view, selection });
  };
  const dispatch = (event: ProfileEvent) => {
    switch (event.type) {
      case 'view':
        change(event.view);
        break;
      case 'select': {
        run(false);
        const selection = repeated(state.selection, event.selection) ? all : event.selection;

        if (selection.kind === 'group') edit(selection.number);

        set({ ...state, selection });
        break;
      }
      case 'panel':
        set({ ...state, panel: event.panel });
        break;
      default:
        set({ ...state, [event.type]: !state[event.type] });
    }
  };
  const profile = { data, state, dispatch };
  return (
    <Surface variant="paper" className={s.study}>
      <header className={s.header} data-plate={plate}>
        <div className={s.title}>
          <span className={s.stamp}>
            {plate}
            {variant}
          </span>
          <Select
            className={s.plate}
            data-design=""
            aria-label={uk ? 'Дизайн' : 'Design'}
            value={plate}
            onChange={changePlate}
          >
            {items}
          </Select>
          {standalone && (
            <Button
              variant="quiet"
              aria-label={t('navbar.change-language')}
              onClick={changeLanguage}
            >
              {uk ? 'EN' : 'UA'}
            </Button>
          )}
        </div>
        <Tabs<View>
          id={id}
          placement="header"
          label={t('profile.view')}
          value={state.view}
          onChange={change}
          items={[
            { value: 'wheel', icon: 'wheel', label: t('profile.wheel') },
            { value: 'profile', icon: 'plan', label: t('profile.plan') },
            { value: 'tower', icon: 'tower', label: t('profile.tower') },
          ]}
        />
      </header>
      <TabPanel
        id={id}
        value={state.view}
        className={s.layout}
        data-evolution={variant ? plate + variant : undefined}
      >
        <div className={variant ? s.studio : s.standard}>
          {variant && (
            <Chooser
              plate={plate}
              variant={variant}
              uk={uk}
              choose={display}
              playing={playing}
              play={play}
            />
          )}
          <Scene
            {...profile}
            title={title}
            plate={plate}
            chart={chart}
            legend={legend}
            variant={variant}
          />
        </div>
        {state.view === 'wheel' ? (
          <Picker {...{ book, section, inspect, groups, current, edit, toggle, update, reset }} />
        ) : (
          <ProfilePanel
            {...profile}
            mode="live"
            title={uk ? 'Весняний туман' : 'Spring Mist'}
            facts={uk ? 'Приклад' : 'Sample'}
          />
        )}
      </TabPanel>
    </Surface>
  );
}
