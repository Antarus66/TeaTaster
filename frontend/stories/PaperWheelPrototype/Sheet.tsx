import { type KeyboardEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, ChipList, FlavorChip, Heading, IconButton } from '@/design-system';
import { useSquare } from '@/shared/hooks/useSquare';
import { Mark } from '@stories/IndependentWheelPrototype/art/Engraving';
import {
  aromas,
  families,
  samples,
  type Plate as Edition,
  type Dial,
  type Family,
  type Group,
} from '@stories/PaperWheelPrototype/model';
import { Plate } from '@stories/PaperWheelPrototype/Plates';
import { Seal } from '@stories/PaperWheelPrototype/art/Mechanism';
import s from '@stories/PaperWheelPrototype/Sheet.module.css';

function FamilyIndex({ dial }: { dial: Dial }) {
  const rows = families.map((family, i) => {
    const picked = family.groups
      .flatMap((group) => group.aromas)
      .filter((note) => dial.picks.includes(note.seed));
    const selectFamily = () => dial.inspect(family);
    return (
      <Button
        key={i}
        variant="quiet"
        className={s.family}
        data-family={i}
        onClick={selectFamily}
        title={family.name[dial.lang]}
      >
        <span className={s.ordinal}>{String(i + 1).padStart(2, '0')}</span>
        <svg viewBox="-25 -25 50 50" width="32" height="32" aria-hidden="true" color={family.deep}>
          <path
            d="M-21 -10L-12 -20L8 -21L20 -11L21 10L10 21L-9 20L-21 10Z"
            fill={family.pigment}
            opacity=".51"
          />
          <Mark index={i} size={38} />
        </svg>
        <span>{family.brief[dial.lang]}</span>
        {!!picked.length && <span className={s.count}>{picked.length}</span>}
      </Button>
    );
  });
  return <div className={s.table}>{rows}</div>;
}

function Details({ dial, family }: { dial: Dial; family: Family }) {
  const { lang } = dial;
  const sections = family.groups.map((group) => {
    const inspectGroup = () => dial.inspect(family, group);
    const choices = group.aromas.map((note) => {
      const picked = dial.picks.includes(note.seed);
      const toggleAroma = () => {
        dial.inspect(family, group);
        dial.toggle(note.seed);
      };
      return (
        <Button
          variant="quiet"
          className={s.choice}
          data-seed={note.seed}
          key={note.seed}
          aria-pressed={picked}
          onClick={toggleAroma}
        >
          <span
            aria-hidden="true"
            style={{
              borderColor: family.deep,
              background: picked ? family.deep : undefined,
            }}
          />
          {note.label[lang]}
        </Button>
      );
    });
    return (
      <section
        key={group.name[0]}
        data-inspected={dial.group === group}
        style={{ borderColor: group.tint }}
      >
        <Button
          className={s.subhead}
          variant="quiet"
          aria-pressed={dial.group === group}
          onClick={inspectGroup}
        >
          {group.name[lang]}
        </Button>
        <div className={s.notes}>{choices}</div>
      </section>
    );
  });
  return <div className={s.details}>{sections}</div>;
}

export function Sheet({ plate }: { plate: Edition }) {
  const { i18n } = useTranslation();
  const lang = i18n.language === 'ua' ? 1 : i18n.language === 'cs' ? 2 : 0;
  const { ref, size } = useSquare();
  const [infusion, change] = useState(2);
  const [records, save] = useState<Record<number, string[]>>({ 1: samples[0], 2: samples[1] });
  const [selected, show] = useState<Family | undefined>(plate === 'lens' ? families[2] : undefined);
  const [group, point] = useState<Group>();
  const [lensFamily, turn] = useState(families[2]);
  const list = useRef<HTMLDivElement>(null);
  const tray = useRef<HTMLDivElement>(null);
  const picks = records[infusion] ?? [];
  const all = ['Aroma families', 'Родини ароматів', 'Rodiny vůní'][lang];
  function inspect(family?: Family, nextGroup?: Group) {
    if (family) turn(family);

    show(family);
    point(nextGroup);

    if (family !== selected) list.current?.scrollTo(0, 0);

    if (family && !selected && list.current?.contains(document.activeElement)) {
      requestAnimationFrame(() =>
        list.current?.querySelector<HTMLButtonElement>('[data-seed]')?.focus(),
      );
    } else if (!family && selected) {
      const row = families.indexOf(selected);
      requestAnimationFrame(() =>
        list.current
          ?.querySelector<HTMLButtonElement>('[data-family="' + row + '"]')
          ?.focus({ preventScroll: true }),
      );
    }
  }
  function toggle(seed: string) {
    const changed = picks.includes(seed) ? picks.filter((id) => id !== seed) : [...picks, seed];
    save({ ...records, [infusion]: changed });
  }
  function back(e: KeyboardEvent<HTMLElement>) {
    if (e.key === 'Escape' && selected) {
      inspect();
    }
  }
  const dial = { plate, compact: size <= 620, lang, selected, group, picks, toggle, inspect };
  const visible = plate === 'lens' && !selected ? { ...dial, selected: lensFamily } : dial;
  const index = families.indexOf(selected ?? lensFamily);
  const returnToIndex = () => inspect();
  const previousFamily = () => inspect(families[(index + 15) % 16]);
  const nextFamily = () => inspect(families[(index + 1) % 16]);
  const previousInfusion = () => change(infusion - 1);
  const nextInfusion = () => change(infusion + 1);
  const chips = picks.map((seed) => {
    const item = aromas.find((row) => row.aroma.seed === seed)!;
    const label = item.aroma.label[lang];
    const removeAroma = (id: string) => {
      toggle(id);
      tray.current?.focus({ preventScroll: true });
    };
    return (
      <FlavorChip
        key={seed}
        variant="live"
        id={seed}
        color={item.group.tint}
        label={label}
        onRemove={removeAroma}
        removeLabel={['Remove ', 'Вилучити ', 'Odebrat '][lang] + label}
      />
    );
  });
  return (
    <main className={s.book} onKeyDown={back}>
      <div className={s.drawing} ref={ref}>
        <Plate dial={visible} />
      </div>
      <div className={s.margin}>
        <header className={s.title}>
          <Seal />
          <Heading level={1} size="brand">
            Tea Wheel
          </Heading>
          <span className={s.tea}>Tieguanyin</span>
        </header>
        <div className={s.heading}>
          {selected ? (
            <Button variant="quiet" className={s.back} onClick={returnToIndex}>
              <span aria-hidden="true">←</span> {all}
            </Button>
          ) : (
            <Heading level={2} size="card">
              {all}
            </Heading>
          )}
          <span className={s.total}>
            {selected ? String(index + 1).padStart(2, '0') + ' / ' : ''}16
          </span>
        </div>
        {selected && (
          <div className={s.active}>
            <svg
              viewBox="-44 -44 88 88"
              aria-hidden="true"
              width="36"
              height="36"
              color={selected.deep}
            >
              <Mark index={index} size={84} />
            </svg>
            <Heading level={2} size="card">
              {selected.name[lang]}
            </Heading>
            <IconButton
              aria-label={['Previous family', 'Попередня родина', 'Předchozí rodina'][lang]}
              onClick={previousFamily}
            >
              ‹
            </IconButton>
            <IconButton
              aria-label={['Next family', 'Наступна родина', 'Další rodina'][lang]}
              onClick={nextFamily}
            >
              ›
            </IconButton>
          </div>
        )}
        <div ref={list} className={s.list}>
          {selected ? <Details dial={dial} family={selected} /> : <FamilyIndex dial={dial} />}
        </div>
        <div className={s.record}>
          <div className={s.turn}>
            <Heading level={2} size="card">
              {['Infusion', 'Пролив', 'Nálev'][lang]} {String(infusion).padStart(2, '0')}
            </Heading>
            <IconButton
              aria-label={['Previous infusion', 'Попередній пролив', 'Předchozí nálev'][lang]}
              disabled={infusion === 1}
              onClick={previousInfusion}
            >
              ‹
            </IconButton>
            <IconButton
              aria-label={['Next infusion', 'Наступний пролив', 'Další nálev'][lang]}
              disabled={infusion === 20}
              onClick={nextInfusion}
            >
              ›
            </IconButton>
          </div>
          <div ref={tray} tabIndex={-1} className={s.picks} aria-live="polite">
            {picks.length ? (
              <ChipList>{chips}</ChipList>
            ) : (
              <span>
                {
                  [
                    'Choose an aroma to record it here.',
                    'Виберіть аромат, щоб додати його сюди.',
                    'Vyberte vůni a zaznamenejte ji zde.',
                  ][lang]
                }
              </span>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
