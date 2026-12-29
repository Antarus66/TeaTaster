import { type ComponentType, type KeyboardEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Heading, IconButton } from '@/design-system';
import {
  families,
  lookup,
  related,
  type Label,
  type Family,
  type Group,
  type Edition,
  type WheelProps,
} from '@stories/IndependentWheelPrototype/data/edition';
import { Silk } from '@stories/IndependentWheelPrototype/art/Silk';
import { Garden } from '@stories/IndependentWheelPrototype/art/Garden';
import { Porcelain } from '@stories/IndependentWheelPrototype/art/Porcelain';
import { Sprig } from '@stories/IndependentWheelPrototype/art/Engraving';
import { Catalog } from '@stories/IndependentWheelPrototype/Catalog';
import { Recordings } from '@stories/IndependentWheelPrototype/Recordings';
import s from '@stories/IndependentWheelPrototype/Study.module.css';

const drawings = { silk: Silk, garden: Garden, porcelain: Porcelain };
export type GroupList = (family: Family) => Group[];
const allGroups: GroupList = (family) => family.groups;
const sample: Record<number, Record<string, number>> = {
  1: { Jasmine: 3, 'Bamboo leaf': 2 },
  2: { Orchid: 4, Peach: 3, 'Light honey': 2 },
};

function Header({
  lang,
  infusion,
  change,
}: {
  lang: WheelProps['lang'];
  infusion: number;
  change: (n: number) => void;
}) {
  const back = () => change(infusion - 1);
  const next = () => change(infusion + 1);
  return (
    <header className={s.header}>
      <div className={s.brand}>
        <svg width="32" height="32" viewBox="-56 -55 112 112" aria-hidden="true">
          <Sprig />
        </svg>
        <Heading level={1} size="brand">
          Tea Wheel
        </Heading>
      </div>
      <div className={s.tea}>
        Tieguanyin <span>· {['Spring oolong', 'Весняний улун', 'Jarní oolong'][lang]}</span>
      </div>
      <div className={s.turn}>
        <IconButton
          aria-label={['Previous infusion', 'Попередній пролив', 'Předchozí nálev'][lang]}
          onClick={back}
          disabled={infusion === 1}
        >
          ‹
        </IconButton>
        <span>
          {['Infusion', 'Пролив', 'Nálev'][lang]} {String(infusion).padStart(2, '0')}
        </span>
        <IconButton
          aria-label={['Next infusion', 'Наступний пролив', 'Další nálev'][lang]}
          onClick={next}
          disabled={infusion === 20}
        >
          ›
        </IconButton>
      </div>
    </header>
  );
}

export function Study({
  edition,
  drawing,
  pigment,
  startInOverview = false,
  groupsFor = allGroups,
}: {
  edition: Edition;
  groupsFor?: GroupList;
  startInOverview?: boolean;
  pigment?: (family: Family) => string;
  drawing?: ComponentType<{ chart: WheelProps }>;
}) {
  const { i18n } = useTranslation();
  const lang = i18n.language === 'ua' ? 1 : i18n.language === 'cs' ? 2 : 0;
  const [infusion, change] = useState(2);
  const [records, save] = useState(sample);
  const [overviewVisible, setOverviewVisible] = useState(startInOverview);
  const [family, show] = useState(families[2]);
  const [group, focus] = useState(families[2].groups[2]);
  const levels = records[infusion] ?? {};
  const picks = Object.keys(levels).map(lookup);
  const Dial = drawing ?? drawings[edition];

  const overview = startInOverview
    ? { visible: overviewVisible, show: () => setOverviewVisible(true) }
    : undefined;
  function returnToWheel(event: KeyboardEvent<HTMLDivElement>) {
    if (
      event.key !== 'Escape' ||
      !overview ||
      overview.visible ||
      event.target instanceof HTMLSelectElement
    ) {
      return;
    }

    overview.show();
    event.currentTarget.querySelector('select')?.focus({ preventScroll: true });
  }
  function open(next: Family, subgroup?: WheelProps['group']) {
    if (overview && !overview.visible && !subgroup && next === family) {
      overview.show();
      return;
    }

    setOverviewVisible(false);
    show(next);
    const reopen = overview?.visible && next === family;
    focus(subgroup ?? (reopen ? group : groupsFor(next)[0]));
  }
  function pick(label: Label) {
    const remaining = { ...levels };

    for (const previous of picks) {
      if (related(label, previous)) delete remaining[previous[0]];
    }

    if (!picks.includes(label)) remaining[label[0]] = 0;

    save({ ...records, [infusion]: remaining });
  }
  function set(node: Label, strength: number) {
    save({ ...records, [infusion]: { ...levels, [node[0]]: strength } });
  }
  const chart: WheelProps = { lang, edition, family, group, picks, open, pick, overview };
  return (
    <div className={s.study} data-edition={edition} onKeyDownCapture={returnToWheel}>
      <Header lang={lang} infusion={infusion} change={change} />
      <main className={s.layout}>
        <div className={s.dial}>
          <Dial chart={chart} />
        </div>
        <div className={s.panel}>
          <Catalog chart={chart} groups={groupsFor(family)} />
          <Recordings
            pigment={pigment}
            chart={chart}
            infusion={infusion}
            levels={levels}
            set={set}
          />
        </div>
      </main>
    </div>
  );
}
