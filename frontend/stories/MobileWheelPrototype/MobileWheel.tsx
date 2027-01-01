import { useState, type ChangeEvent, type ComponentType, type KeyboardEvent } from 'react';
import {
  Button,
  ChipList,
  FlavorChip,
  Heading,
  IconButton,
  Input,
  NumberStepper,
} from '@/design-system';
import { intensityLabel } from '@/design-system/labels/intensity';
import { useIntensity } from '@/design-system/wheels/interaction/useIntensity';
import type { Intensity } from '@/shared/types/tasting';
import type { Aroma } from '@/shared/models/wheel';
import { aromas, citrus, cycle, groups, useLabels } from '@stories/MobileWheelPrototype/sample';
import { FamilyCircle, Quarter } from '@stories/MobileWheelPrototype/Wheel';
import s from '@stories/MobileWheelPrototype/mobile.module.css';

type Mode = 'quarter' | 'circle' | 'finder' | 'expanded' | ComponentType<Actions>;
type Reading = { selected: string[]; values: Record<string, Intensity> };
export type Actions = { selected: string[]; toggle: (id: string) => void };

function Choices({ notes, selected, toggle }: Actions & { notes: Aroma[] }) {
  const { lang } = useLabels();
  const buttons = notes.map((note) => {
    const picked = selected.includes(note.id);
    const pick = () => toggle(note.id);

    return (
      <Button
        key={note.id}
        data-strength-id={note.id}
        aria-pressed={picked}
        className={s.choice}
        onClick={pick}
      >
        <span className={s.mark} style={{ backgroundColor: note.getColor() }} aria-hidden>
          {picked && '✓'}
        </span>
        {note.label(lang)}
      </Button>
    );
  });

  return <div className={s.choices}>{buttons}</div>;
}

function Finder(actions: Actions) {
  const { lang, text } = useLabels();
  const [query, setQuery] = useState('');
  const update = (e: ChangeEvent<HTMLInputElement>) => setQuery(e.target.value);
  const term = query.trim().toLowerCase();
  const matches = groups.flatMap(({ family, group, aromas }) => {
    const title = family.label(lang) + ' · ' + group.label(lang);
    const notes = aromas.filter((note) =>
      (title + ' ' + note.label(lang)).toLowerCase().includes(term),
    );

    if (!notes.length) return [];

    return (
      <section key={group.id} className={s.section}>
        <Heading level={2}>{title}</Heading>
        <Choices {...actions} notes={notes} />
      </section>
    );
  });

  return (
    <div className={s.finder}>
      <Input
        type="search"
        aria-label={text.search}
        placeholder={text.search}
        onChange={update}
        value={query}
      />
      <div key={term} className={s.results}>
        {matches.length ? matches : <p role="status">{text.nothing}</p>}
      </div>
    </div>
  );
}

function Browse({ mode, ...actions }: Actions & { mode: 'quarter' | 'circle' | 'expanded' }) {
  const { lang, text } = useLabels();
  const [current, choose] = useState(citrus);
  const { family, group, aromas } = groups[current];
  const quarter = mode !== 'circle';
  const skip = quarter ? 1 : 2;
  const previous = () => choose(cycle(current - skip));
  const next = () => choose(cycle(current + skip));

  function navigate(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;

    e.preventDefault();

    if (e.key === 'ArrowLeft') previous();
    else next();
  }

  const Wheel = quarter ? Quarter : FamilyCircle;
  const familyChoices = groups
    .filter((item) => item.family === family)
    .map((item) => (
      <section key={item.group.id} className={s.section}>
        <Heading level={3}>{item.group.label(lang)}</Heading>
        <Choices {...actions} notes={item.aromas} />
      </section>
    ));

  return (
    <div className={s.browse} data-mode={mode}>
      <div className={s.art}>
        <Wheel
          expanded={mode === 'expanded'}
          selected={actions.selected}
          current={current}
          choose={choose}
        />
        <p>{quarter ? text.drag : text.tap}</p>
      </div>
      <div className={s.selection}>
        <div className={s.navigator} onKeyDown={navigate}>
          <IconButton aria-label={quarter ? text.previous : text.back} onClick={previous}>
            ←
          </IconButton>
          <div aria-live="polite">
            {quarter && <span>{family.label(lang)}</span>}
            <Heading level={2} size="card">
              {(quarter ? group : family).label(lang)}
            </Heading>
          </div>
          <IconButton aria-label={quarter ? text.next : text.forward} onClick={next}>
            →
          </IconButton>
        </div>
        <div className={s.results} key={current}>
          {quarter ? <Choices notes={aromas} {...actions} /> : familyChoices}
        </div>
      </div>
    </div>
  );
}

function Tray({ infusion, selected, values, toggle }: Reading & Actions & { infusion: number }) {
  const { t, lang, text } = useLabels();
  const chips = selected.map((id) => {
    const note = aromas.find((aroma) => aroma.id === id);

    if (!note) return null;

    const label = note.label(lang);
    const remove = t('ui.remove', { label }) + ' · ' + t('ui.infusion', { number: infusion });

    return (
      <FlavorChip
        key={id}
        id={id}
        color={note.getColor()}
        label={label}
        infusion={infusion}
        variant="live"
        onRemove={toggle}
        intensity={intensityLabel(t, values[id])}
        removeLabel={remove}
      />
    );
  });

  return (
    <footer className={s.tray}>
      <div className={s.summary} aria-live="polite">
        {t('ui.selections')} · {selected.length}
      </div>
      {chips.length ? <ChipList className={s.chips}>{chips}</ChipList> : <p>{text.choose}</p>}
    </footer>
  );
}

function Picker({
  mode,
  reading,
  update,
}: {
  mode: Mode;
  reading: Reading;
  update: (reading: Reading) => void;
}) {
  const { selected, values } = reading;
  const { text } = useLabels();

  function change(id: string, value?: Intensity) {
    const next = { ...values };

    if (value) next[id] = value;
    else delete next[id];

    update({
      selected: value && !selected.includes(id) ? [...selected, id] : selected,
      values: next,
    });
  }

  function toggle(id: string) {
    update(toggleReading(reading, id));
  }

  const editor = useIntensity(aromas, { values, change });
  const actions = { selected, toggle };
  const CustomPicker = mode;
  const control =
    typeof CustomPicker !== 'string' ? (
      <CustomPicker {...actions} />
    ) : CustomPicker === 'finder' ? (
      <Finder {...actions} />
    ) : (
      <Browse mode={CustomPicker} {...actions} />
    );

  return (
    <div className={s.picker} {...editor.handlers}>
      {control}
      {typeof mode === 'string' && <p>{text.hold}</p>}
      {editor.overlay}
    </div>
  );
}

function toggleReading({ selected, values }: Reading, id: string): Reading {
  const next = { ...values };
  delete next[id];
  const picks = selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id];
  return { selected: picks, values: next };
}

export function MobileWheel({ mode }: { mode: Mode }) {
  const { t } = useLabels();
  const [infusion, switchTo] = useState(2);
  const [record, setRecord] = useState<Record<number, Reading>>({
    1: { selected: ['lemon', 'rose'], values: { lemon: 4 } },
    2: { selected: ['jasmine', 'lemon'], values: { lemon: 2 } },
  });
  const reading = record[infusion] ?? { selected: [], values: {} };
  const update = (next: Reading) => setRecord({ ...record, [infusion]: next });
  const remove = (id: string) => update(toggleReading(reading, id));

  return (
    <main className={s.page}>
      <header className={s.header}>
        <div>
          <span>{t('styleGallery.shino')}</span>
          <Heading level={1} size="card">
            Spring Mist
          </Heading>
        </div>
        <div>
          <span>{t('ui.shortInfusion')}</span>
          <NumberStepper
            value={infusion}
            label={t('ui.chooseInfusion')}
            previousLabel={t('ui.prevInfusion')}
            nextLabel={t('ui.nextInfusion')}
            onChange={switchTo}
          />
        </div>
      </header>
      <Picker mode={mode} reading={reading} update={update} />
      <Tray infusion={infusion} {...reading} toggle={remove} />
    </main>
  );
}
