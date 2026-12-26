import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  ChipList,
  FlavorChip,
  Heading,
  IconButton,
  Landscape,
  Surface,
  Text,
} from '@/design-system';
import { editions, type Note, type Plate, vocabulary } from '@stories/AromaAtlasPrototype/atlas';
import type { Chart } from '@stories/AromaAtlasPrototype/Common';
import { Atlas } from '@stories/AromaAtlasPrototype/plates/Atlas';
import { Fan } from '@stories/AromaAtlasPrototype/plates/Fan';
import { Garden } from '@stories/AromaAtlasPrototype/plates/Garden';
import { Lotus } from '@stories/AromaAtlasPrototype/plates/Lotus';
import { Slips } from '@stories/AromaAtlasPrototype/plates/Slips';
import { Currents } from '@stories/AromaAtlasPrototype/plates/Currents';
import { Motif } from '@stories/AromaAtlasPrototype/Illustrations';
import s from '@stories/AromaAtlasPrototype/Study.module.css';

const wheels = { A: Lotus, B: Atlas, C: Slips, D: Fan, E: Garden, F: Currents };

type PickerProps = {
  notes: Note[];
  picks: string[];
  toggle: (id: string) => void;
};

function Picker({ notes, picks, toggle }: PickerProps) {
  const options = notes.map((note) => {
    const pick = () => toggle(note.id);
    const chosen = picks.includes(note.id);

    return (
      <Button
        key={note.id}
        variant="quiet"
        className={s.option}
        data-choice={note.id}
        onClick={pick}
        aria-pressed={chosen}
        style={{ backgroundColor: chosen ? note.wash : undefined }}
      >
        {note.label}
      </Button>
    );
  });

  return <div className={s.picker}>{options}</div>;
}

export function Study({ plate }: { plate: Plate }) {
  const { t, i18n } = useTranslation();
  const uk = i18n.language === 'ua';
  const [focus, setFocus] = useState(9);
  const [picks, setPicks] = useState<string[]>([]);
  const { families, taste, feel } = vocabulary(uk ? 'ua' : 'en');
  const active = families[focus];
  const edition = editions[plate];
  const Wheel = wheels[plate];
  const inventory = [...families.flatMap((f) => f.notes), ...taste, ...feel];
  const selected = inventory.filter((note) => picks.includes(note.id));
  const buttons = selected.map((note) => (
    <FlavorChip
      key={note.id}
      id={note.id}
      label={note.label}
      color={note.wash}
      variant="live"
      removeLabel={(uk ? 'Прибрати ' : 'Remove ') + note.label}
      onRemove={remove}
    />
  ));

  function remove(id: string) {
    setPicks((before) => before.filter((value) => value !== id));
  }

  function toggle(id: string) {
    setPicks((before) =>
      before.includes(id) ? before.filter((value) => value !== id) : [...before, id],
    );
  }

  const choose: Chart['choose'] = (note, family) => {
    setFocus(family.id);
    toggle(note.id);
  };

  const previous = () => setFocus((focus + families.length - 1) % families.length);
  const next = () => setFocus((focus + 1) % families.length);
  const clear = () => setPicks([]);
  const selection = buttons.length ? (
    <ChipList>{buttons}</ChipList>
  ) : (
    <Text tone="muted">{uk ? 'Оберіть першу ноту.' : 'Pick a first note.'}</Text>
  );

  return (
    <Surface variant="paper" className={s.study}>
      <header className={s.header}>
        <Heading size="brand">Tea Taster</Heading>
        <div className={s.title}>
          <span className={s.stamp}>{plate}</span>
          <Heading level={1} size="card">
            {edition[uk ? 1 : 0]}
          </Heading>
        </div>
        <span className={s.legend}>{uk ? '12 груп · 72 аромати' : '12 families · 72 aromas'}</span>
      </header>
      <main className={s.layout}>
        <div className={s.art}>
          <svg
            data-plate={plate}
            viewBox="-500 -500 1000 1000"
            role="group"
            aria-label={t('ui.wheel')}
          >
            <Wheel
              families={families}
              active={active}
              picks={picks}
              inspect={setFocus}
              choose={choose}
            />
          </svg>
        </div>
        <section className={s.right}>
          <div className={s.emblem} aria-hidden="true">
            <svg width="65" height="65" viewBox="-55 -55 110 110">
              <circle r="53" fill={active.wash} opacity=".35" />
              <Motif id={focus} size={86} ink={active.ink} />
            </svg>
          </div>
          <div className={s.browse}>
            <IconButton aria-label={uk ? 'Попередня група' : 'Previous family'} onClick={previous}>
              ←
            </IconButton>
            <Heading size="card" className={s.active} aria-live="polite">
              {active.name}
            </Heading>
            <IconButton aria-label={uk ? 'Наступна група' : 'Next family'} onClick={next}>
              →
            </IconButton>
          </div>
          <Picker notes={active.notes} picks={picks} toggle={toggle} />
          <div className={s.summary}>
            <Heading>{t('ui.selections')}</Heading>
            {buttons.length > 0 && (
              <Button variant="quiet" onClick={clear}>
                {uk ? 'Очистити' : 'Clear'}
              </Button>
            )}
          </div>
          <div aria-live="polite" className={s.chips}>
            {selection}
          </div>
        </section>
        <section className={s.left}>
          <p>{edition[uk ? 3 : 2]}</p>
          <Heading>{uk ? 'Смак' : 'Taste'}</Heading>
          <Picker notes={taste} picks={picks} toggle={toggle} />
          <Heading>{uk ? 'Відчуття в роті' : 'Mouthfeel'}</Heading>
          <Picker notes={feel} picks={picks} toggle={toggle} />
          <Landscape scene="bamboo" />
        </section>
      </main>
    </Surface>
  );
}
