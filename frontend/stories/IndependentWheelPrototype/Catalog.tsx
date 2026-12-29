import type { ChangeEvent } from 'react';
import { Button, Heading, Select } from '@/design-system';
import {
  families,
  type WheelProps,
  type Label,
  type Group,
} from '@stories/IndependentWheelPrototype/data/edition';
import { Mark } from '@stories/IndependentWheelPrototype/art/Engraving';
import s from '@stories/IndependentWheelPrototype/Study.module.css';

function Choice({
  chart,
  node,
  group,
  broad = false,
}: {
  chart: WheelProps;
  node: Label;
  group?: Group;
  broad?: boolean;
}) {
  const { lang, family, picks, pick, open } = chart;
  const selected = picks.includes(node);
  function toggle() {
    if (group) open(family, group);

    pick(node);
  }
  const label = node[lang];
  const symbol = selected ? '✓' : '+';
  const name = node === family.name ? ['Whole family', 'Уся родина', 'Celá rodina'][lang] : label;
  return (
    <Button
      variant="quiet"
      className={broad ? s.broad : s.note}
      aria-pressed={selected}
      aria-label={name}
      onClick={toggle}
    >
      {broad && <span aria-hidden="true">{symbol} </span>}
      {name}
    </Button>
  );
}
function NoteGroup({ chart, group }: { chart: WheelProps; group: Group }) {
  const notes = group.notes.map((note) => (
    <Choice key={note[0]} chart={chart} node={note} group={group} />
  ));
  return (
    <div className={s.group}>
      <Choice chart={chart} node={group.name} group={group} broad />
      <div className={s.notes}>{notes}</div>
    </div>
  );
}
export function Catalog({
  chart,
  groups: visible = chart.family.groups,
}: {
  chart: WheelProps;
  groups?: Group[];
}) {
  const { family, lang, open, overview } = chart;
  const all = ['All families', 'Усі родини', 'Všechny rodiny'][lang];
  const select = (event: ChangeEvent<HTMLSelectElement>) => {
    if (event.target.value === 'all') return overview?.show();

    open(families[Number(event.target.value)]);
  };
  const options = families.map((f, i) => (
    <option key={f.name[0]} value={i}>
      {f.name[lang]}
    </option>
  ));
  const groups = visible.map((group) => (
    <NoteGroup chart={chart} group={group} key={group.name[0]} />
  ));
  const title = ['Aroma family', 'Родина ароматів', 'Rodina vůní'][lang];
  return (
    <section>
      <div className={s.title}>
        <svg width="48" height="48" viewBox="-45 -45 90 90" aria-hidden="true">
          <Mark index={families.indexOf(family)} size={84} />
        </svg>
        <div className={s.picker}>
          <span className={s.label}>{title}</span>
          <Heading level={2} size="page">
            {overview?.visible ? all : family.name[lang]} <span aria-hidden="true">⌄</span>
          </Heading>
          <Select
            aria-label={title}
            value={overview?.visible ? 'all' : families.indexOf(family)}
            onChange={select}
          >
            {overview && <option value="all">{all}</option>}
            {options}
          </Select>
        </div>
      </div>
      {!overview?.visible && (
        <div className={s.catalog}>
          <Choice chart={chart} node={family.name} broad />
          {groups}
        </div>
      )}
    </section>
  );
}
