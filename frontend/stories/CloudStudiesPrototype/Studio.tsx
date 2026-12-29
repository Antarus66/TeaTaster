import { type ChangeEvent, useId, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AllControl, Button, Heading, Select, TabPanel, Tabs, Text } from '@/design-system';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import type { ProfileGroup, Selection } from '@/shared/types/profile';
import type { Intensity } from '@/shared/types/tasting';
import { aromas, labels, observations, sample } from '@stories/CloudStudiesPrototype/model';
import { ScoreTable } from '@stories/CloudStudiesPrototype/ScoreTable';
import { Plate } from '@stories/CloudStudiesPrototype/Plate';
import s from '@stories/CloudStudiesPrototype/Studio.module.css';

const all: Selection = { kind: 'all' };
const initialRows = aromas
  .filter((a) => sample.some((g) => g.picks.includes(a.id)))
  .map((a) => a.id);
type View = 'both' | 'profile' | 'tower';
const appearance = { style: 'cloudy-mountains', face: 'cloudy-mountains' } as const;

export function Studio({ initialView = 'both' }: { initialView?: View }) {
  const { t, i18n } = useTranslation();
  const copy = labels(i18n.language);
  const tabs = useId();
  const [view, switchView] = useState<View>(initialView);
  const [groups, fill] = useState(sample);
  const [rows, list] = useState(initialRows);
  const [selection, focus] = useState<Selection>(all);
  const layers = useMemo(
    () => observations(groups, selection, i18n.language),
    [groups, selection, i18n.language],
  );
  const selected = 'id' in selection ? selection.id : undefined;
  const number = 'number' in selection ? selection.number : undefined;

  function edit(row: ProfileGroup, id: string, value?: Intensity) {
    const intensities = { ...row.intensities };
    const picks = new Set(row.picks);

    if (value) {
      intensities[id] = value;
      picks.add(id);
    } else {
      delete intensities[id];
      picks.delete(id);
    }

    fill(groups.map((g) => (g === row ? { ...row, picks: [...picks], intensities } : g)));

    if ((selected && selected !== id) || (number && number !== row.number)) focus(all);
  }
  function trace(id: string) {
    focus(id === selected ? all : { kind: 'aroma', id });
  }
  const unused = aromas.filter((a) => !rows.includes(a.id));
  const choose = (n: number) => focus(n === number ? all : { kind: 'group', number: n });
  const showAll = () => focus(all);
  const reset = () => {
    fill(sample);
    list(initialRows);
    showAll();
  };
  const options = unused.map((a) => (
    <option key={a.id} value={a.id}>
      {a.label(i18n.language)}
    </option>
  ));
  const add = (e: ChangeEvent<HTMLSelectElement>) => {
    const id = e.currentTarget.value;
    const row = groups.find((g) => g.number === number) ?? groups[0];

    if (!id) return;

    list([...rows, id]);
    edit(row, id, 3);
  };
  return (
    <AppearanceContext.Provider value={appearance}>
      <main className={s.page}>
        <header className={s.header}>
          <div className={s.brand}>
            <Heading wordmark size="card">
              Tea Wheel
            </Heading>
            <span>{copy.wheel}</span>
          </div>
          <Tabs<View>
            id={tabs}
            placement="header"
            label={t('profile.view')}
            value={view}
            onChange={switchView}
            items={[
              { value: 'both', label: copy.together },
              { value: 'profile', label: t('profile.plan'), icon: 'plan' },
              { value: 'tower', label: t('profile.tower'), icon: 'tower' },
            ]}
          />
          <div className={s.tea}>{copy.tea}</div>
        </header>
        <div className={s.spread}>
          <TabPanel className={s.plates} id={tabs} value={view} data-view={view} tabIndex={-1}>
            {view !== 'tower' && <Plate layers={layers} trace={trace} />}
            {view !== 'profile' && <Plate layers={layers} tower trace={trace} />}
          </TabPanel>
          <aside className={s.ledger}>
            <div className={s.intro}>
              <div className={s.title}>
                <span>B</span>
                <Heading size="review" level={1}>
                  {copy.title}
                </Heading>
              </div>
              <Text>{copy.description}</Text>
            </div>
            <div className={s.picks}>
              <div className={s.legend}>
                <Heading size="panel">{t('profile.panel')}</Heading>
                <AllControl
                  all={selection.kind === 'all'}
                  label={t('profile.all')}
                  onAll={showAll}
                />
              </div>
              <ScoreTable
                groups={groups}
                rows={rows}
                edit={edit}
                selected={selected}
                number={number}
                choose={choose}
                trace={trace}
              />
              <div className={s.changes}>
                <Select
                  aria-label={copy.add}
                  density="compact"
                  value=""
                  disabled={!unused.length}
                  onChange={add}
                >
                  <option value="">＋ {copy.add}</option>
                  {options}
                </Select>
                <Button variant="quiet" onClick={reset}>
                  {copy.reset}
                </Button>
              </div>
              <Text tone="muted">{copy.picks}</Text>
            </div>
          </aside>
        </div>
      </main>
    </AppearanceContext.Provider>
  );
}
