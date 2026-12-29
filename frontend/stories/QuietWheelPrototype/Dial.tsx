import { type MouseEvent, type PointerEvent, useId, useRef } from 'react';
import { interpolateRgb } from 'd3';
import { sector, spokenLabel, Target } from '@stories/IndependentWheelPrototype/art/Segments';
import { rotate, type Band, type Group, type Aroma } from '@stories/PaperWheelPrototype/model';
import { Arc, Word } from '@stories/PaperWheelPrototype/art/Rings';
import { Brush } from '@stories/QuietWheelPrototype/Brush';
import { plan, type Plan, type Reading } from '@stories/QuietWheelPrototype/model';
import s from '@stories/QuietWheelPrototype/Study.module.css';

type Row = { reading: Reading; geometry: Plan; band: Band };
function Paper({ reading, geometry, band }: Row) {
  const { print, start, near, far, wide } = geometry;
  const { family, span, angle } = band;
  const id = useId();
  const { finish } = reading;
  const shade =
    finish === 'celadon'
      ? '#86ac9b'
      : finish === 'shino'
        ? '#d9b685'
        : finish === 'mist'
          ? '#9eb3b7'
          : family.pigment;
  const color = interpolateRgb(family.pigment, shade)(0.28);
  const fade = finish === 'mist';
  const contrast = finish === 'silk';
  const isOpen = reading.selected === family;
  const edge = finish === 'resist' ? 8 : 0;
  const brush = finish === 'citrus' && geometry.detailed ? near : start;
  return (
    <g transform={rotate(angle)} pointerEvents="none" aria-hidden="true">
      <defs>
        <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="484">
          <stop
            offset={start / 484}
            stopColor={color}
            stopOpacity={fade ? 0.17 : finish === 'celadon' ? 1 : contrast ? 0.84 : 0.68}
          />
          <stop offset=".63" stopColor={color} stopOpacity={fade ? 0.7 : contrast ? 0.77 : 1} />
          <stop offset="1" stopColor={color} stopOpacity={finish === 'celadon' ? 0.13 : 1} />
        </radialGradient>
      </defs>
      <path
        d={sector(span - print.gap, brush, 484, 0)}
        fill={'url(#' + id + ')'}
        opacity={print.tint + (isOpen ? 0.11 : 0)}
      />
      {finish === 'resist' && (
        <path
          d={sector(span - print.gap, geometry.head - 6, geometry.head, 0)}
          fill="var(--tt-color-paper)"
          opacity=".93"
        />
      )}
      {print.rule > 0 && (
        <path
          d={'M0 -' + (start + 9) + 'V-' + (finish === 'letter' ? 477 : 483)}
          transform={rotate(-span / 2)}
          stroke={family.deep}
          strokeWidth="1.15"
          opacity={print.rule}
        />
      )}
      {edge > 0 && !wide && (
        <path
          d={sector(span - print.gap, far - edge, far, 0)}
          fill={family.pigment}
          opacity=".82"
        />
      )}
      {finish === 'bamboo' && (
        <path
          d={sector(span - print.gap, near, near + 4, 0)}
          fill="var(--tt-color-paper)"
          opacity=".91"
        />
      )}
    </g>
  );
}

function Caption({ reading, geometry, band }: Row) {
  const { angle, span, family } = band;
  const { print, head, end, middle } = geometry;
  const { lang, selected, inspect, compact } = reading;
  const active = selected === family;
  const choose = () => inspect(active ? undefined : family);
  const color = active ? family.deep : family.pigment;
  return (
    <Target
      kind="family"
      angle={angle}
      name={spokenLabel(family.name[lang], family.brief[lang])}
      active={active}
      action={choose}
    >
      <path
        d={sector(span - print.gap, head, end, 0)}
        fill={color}
        fillOpacity={active ? 1 : print.family}
      />
      <g fill={active ? 'var(--tt-color-panel)' : 'var(--tt-color-ink)'}>
        <Arc
          label={family.brief[lang]}
          radius={(head + end) / 2}
          size={compact ? 32 : middle ? 20.5 : 21.5}
          angle={angle}
          span={span - (middle ? 0 : 1)}
        />
      </g>
    </Target>
  );
}

type LeafProps = Row & { group: Group; note: Aroma; angle: number; span: number };
function Choice({ reading, geometry, band, group, note, angle, span }: LeafProps) {
  const { near, far } = geometry;
  const { picks, inspect, toggle, lang, finish } = reading;
  const active = picks.includes(note.seed);
  const label = note.label[lang];
  const press = () => {
    inspect(band.family, group);
    toggle(note.seed);
  };
  const outer = far - (finish === 'resist' ? 20 : 12);
  return (
    <Target name={label} kind="note" active={active} angle={angle} action={press}>
      <path
        d={sector(span - 0.02, near + 1, far - 1, 0)}
        fill={active ? band.family.pigment : group.tint}
        fillOpacity={active ? 0.68 : 0}
      />
      <g className={s.note} fill="var(--tt-color-ink)">
        <Word
          angle={angle}
          label={label}
          alignRim
          radius={outer}
          room={outer - near - 10}
          size={geometry.middle ? 16.8 : 16}
          bold={active}
        />
      </g>
      {active && <circle cy={-outer - 6} r="3.1" fill={band.family.deep} />}
    </Target>
  );
}
function GroupBand({
  reading,
  geometry,
  band,
  part,
  index,
}: Row & { part: Band['groups'][number]; index: number }) {
  const { group, width, center } = part;
  const { start, split, print, wide, detailed } = geometry;
  const { lang, inspect, compact } = reading;
  const active = group === reading.group;
  const choose = () => inspect(band.family, group);
  const pitch = width / group.aromas.length;
  const choices =
    detailed &&
    group.aromas.map((note, i) => (
      <Choice
        key={note.seed}
        reading={reading}
        band={band}
        geometry={geometry}
        group={group}
        note={note}
        angle={center + (i - (group.aromas.length - 1) / 2) * pitch}
        span={pitch}
      />
    ));
  const marked = group.aromas.some((note) => reading.picks.includes(note.seed));
  const spread = wide || compact;
  const from = geometry.inner ? geometry.end : start;
  const divider = geometry.middle ? split : geometry.far;
  return (
    <g>
      {index > 0 && detailed && (
        <path
          transform={rotate(center - width / 2)}
          d={'M0 -' + (start + 8) + 'V-' + (divider - 5)}
          stroke={band.family.deep}
          strokeWidth=".85"
          opacity=".23"
          pointerEvents="none"
        />
      )}
      <Target name={group.name[lang]} kind="group" angle={center} active={active} action={choose}>
        <path
          d={sector(width - 0.04, from, split, 0)}
          fill={active ? band.family.pigment : group.tint}
          fillOpacity={active ? 0.78 : print.group}
        />
        <g fill="var(--tt-color-ink)">
          <Word
            angle={center}
            radius={spread ? (from + split) / 2 : split - 10}
            label={group.name[lang]}
            size={compact ? 29 : wide ? 22 : 15.65}
            room={split - from - (spread ? 36 : 24)}
            alignRim={!spread}
            bold={active}
          />
          {!detailed && marked && (
            <circle cy={-from - 11} r={compact ? 5 : 3.5} fill={band.family.deep} />
          )}
        </g>
      </Target>
      {choices}
    </g>
  );
}
function Section({ reading, geometry, band }: Row) {
  const groups = band.groups.map((part, index) => (
    <GroupBand
      key={part.group.name[0]}
      reading={reading}
      geometry={geometry}
      band={band}
      part={part}
      index={index}
    />
  ));
  return (
    <g>
      <Paper reading={reading} geometry={geometry} band={band} />
      <Caption reading={reading} geometry={geometry} band={band} />
      {groups}
    </g>
  );
}
export function Dial({ reading }: { reading: Reading }) {
  const geometry = plan(reading);
  const rows = geometry.bands.map((band) => (
    <Section key={band.index} reading={reading} band={band} geometry={geometry} />
  ));
  const touch = useRef<SVGGElement | null>(null);
  function remember(e: PointerEvent<SVGSVGElement>) {
    touch.current =
      e.pointerType === 'touch'
        ? (document.elementFromPoint(e.clientX, e.clientY)?.closest<SVGGElement>('g[data-tier]') ??
          null)
        : null;
  }
  function reset() {
    touch.current = null;
  }
  function tap(e: MouseEvent<SVGSVGElement>) {
    const hit = touch.current;
    reset();

    if (
      !hit?.isConnected ||
      !e.detail ||
      !(e.target instanceof SVGElement) ||
      hit.contains(e.target)
    ) {
      return;
    }

    e.stopPropagation();
    hit.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }
  return (
    <svg
      className={s.dial}
      data-finish={reading.finish}
      viewBox="-494 -494 988 988"
      role="group"
      aria-label={['Aroma wheel', 'Коло ароматів', 'Kolo vůní'][reading.lang]}
      onPointerDown={remember}
      onPointerCancel={reset}
      onClickCapture={tap}
    >
      {rows}
      <Brush finish={reading.finish} radius={geometry.start} />
    </svg>
  );
}
