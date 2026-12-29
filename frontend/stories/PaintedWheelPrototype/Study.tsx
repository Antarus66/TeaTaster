import { type KeyboardEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Heading, IconButton } from '@/design-system';
import { useSquare } from '@/shared/hooks/useSquare';
import {
  aromas,
  families,
  samples,
  type Family,
  type Group,
} from '@stories/PaperWheelPrototype/model';
import type { Finish, Reading } from '@stories/PaintedWheelPrototype/model';
import { Dial } from '@stories/PaintedWheelPrototype/Dial';
import s from '@stories/QuietWheelPrototype/Study.module.css';

function Catalog({ reading }: { reading: Reading }) {
  const { lang, selected, inspect, picks, toggle } = reading;
  const familiesLabel = ['Aroma families', 'Родини ароматів', 'Rodiny vůní'][lang];
  const back = () => inspect();

  if (!selected) {
    const entries = families.map((family, i) => {
      const choose = () => inspect(family);
      const marked = family.groups.some((group) =>
        group.aromas.some((note) => picks.includes(note.seed)),
      );
      return (
        <Button
          key={i}
          data-family={i}
          className={s.line}
          variant="quiet"
          title={family.name[lang]}
          onClick={choose}
        >
          <i aria-hidden="true" style={{ background: family.pigment }} />
          <span data-marked={marked}>{family.brief[lang]}</span>
        </Button>
      );
    });
    return (
      <section>
        <Heading level={2} size="card">
          {familiesLabel}
        </Heading>
        <div className={s.index}>{entries}</div>
      </section>
    );
  }

  const sections = selected.groups.map((group) => {
    const focus = () => inspect(selected, group);
    const choices = group.aromas.map((note) => {
      const choose = () => {
        inspect(selected, group);
        toggle(note.seed);
      };
      return (
        <Button
          key={note.seed}
          variant="quiet"
          className={s.choice}
          data-seed={note.seed}
          onClick={choose}
          aria-pressed={picks.includes(note.seed)}
        >
          {note.label[lang]}
        </Button>
      );
    });
    return (
      <div key={group.name[0]} className={s.section}>
        <Button
          className={s.sub}
          variant="quiet"
          aria-pressed={reading.group === group}
          onClick={focus}
          style={{ borderColor: group.tint }}
        >
          {group.name[lang]}
        </Button>
        <div className={s.words}>{choices}</div>
      </div>
    );
  });
  return (
    <section>
      <Button variant="quiet" className={s.back} onClick={back}>
        <span aria-hidden="true">←</span> {familiesLabel}
      </Button>
      <Heading level={2} size="card">
        {selected.name[lang]}
      </Heading>
      {sections}
    </section>
  );
}

export function Study({ finish }: { finish: Finish }) {
  const { i18n } = useTranslation();
  const lang = i18n.language === 'ua' ? 1 : i18n.language === 'cs' ? 2 : 0;
  const { size, ref } = useSquare();
  const [infusion, change] = useState(2);
  const [records, save] = useState<Record<number, string[]>>({ 1: samples[0], 2: samples[1] });
  const [selected, show] = useState<Family>();
  const [group, point] = useState<Group>();
  const list = useRef<HTMLDivElement>(null);
  const tray = useRef<HTMLDivElement>(null);
  const picks = records[infusion] ?? [];
  function inspect(next?: Family, part?: Group) {
    const inList = list.current?.contains(document.activeElement);
    show(next);
    point(part);

    if (next !== selected) list.current?.scrollTo(0, 0);

    if (inList && next && !selected) {
      requestAnimationFrame(() =>
        list.current?.querySelector<HTMLButtonElement>('[data-seed]')?.focus(),
      );
    } else if (!next && selected) {
      const old = families.indexOf(selected);
      requestAnimationFrame(() =>
        list.current
          ?.querySelector<HTMLButtonElement>('[data-family="' + old + '"]')
          ?.focus({ preventScroll: true }),
      );
    }
  }
  function toggle(seed: string) {
    const next = picks.includes(seed) ? picks.filter((id) => id !== seed) : [...picks, seed];
    save({ ...records, [infusion]: next });
  }
  function escape(e: KeyboardEvent<HTMLElement>) {
    if (e.key === 'Escape' && selected) inspect();
  }
  const reading = { finish, compact: size <= 620, lang, selected, group, picks, toggle, inspect };
  const previous = () => change(infusion - 1);
  const next = () => change(infusion + 1);
  const picked = picks.map((seed) => {
    const row = aromas.find((item) => item.aroma.seed === seed)!;
    const label = row.aroma.label[lang];
    const remove = () => {
      toggle(seed);
      tray.current?.focus({ preventScroll: true });
    };
    return (
      <Button
        variant="quiet"
        key={seed}
        className={s.picked}
        onClick={remove}
        aria-label={['Remove ', 'Вилучити ', 'Odebrat '][lang] + label}
        style={{ borderColor: row.group.tint }}
      >
        {label}
        <span aria-hidden="true">×</span>
      </Button>
    );
  });
  return (
    <main className={s.page} onKeyDown={escape}>
      <div ref={ref} className={s.wheel}>
        <Dial reading={reading} />
      </div>
      <div className={s.column}>
        <header className={s.header}>
          <Heading level={1} size="brand">
            Tea Wheel
          </Heading>
          <span>Tieguanyin</span>
        </header>
        <div className={s.list} ref={list}>
          <Catalog reading={reading} />
        </div>
        <footer className={s.foot}>
          <div className={s.turn}>
            <Heading level={2} size="card">
              {['Infusion', 'Пролив', 'Nálev'][lang]} {infusion}
            </Heading>
            <IconButton
              aria-label={['Previous infusion', 'Попередній пролив', 'Předchozí nálev'][lang]}
              disabled={infusion === 1}
              onClick={previous}
            >
              ‹
            </IconButton>
            <IconButton
              aria-label={['Next infusion', 'Наступний пролив', 'Další nálev'][lang]}
              disabled={infusion === 20}
              onClick={next}
            >
              ›
            </IconButton>
          </div>
          <div ref={tray} tabIndex={-1} aria-live="polite" className={s.words}>
            {picked.length ? (
              picked
            ) : (
              <span className={s.empty}>
                {['Choose an aroma', 'Оберіть аромат', 'Vyberte vůni'][lang]}
              </span>
            )}
          </div>
        </footer>
      </div>
    </main>
  );
}
