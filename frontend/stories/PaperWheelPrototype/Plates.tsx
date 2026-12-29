import { type MouseEvent, type PointerEvent, useRef } from 'react';
import { sector, spokenLabel, Target } from '@stories/IndependentWheelPrototype/art/Segments';
import { Mark } from '@stories/IndependentWheelPrototype/art/Engraving';
import {
  bandPlan,
  families,
  type Dial,
  type Band,
  rotate,
  sequence,
} from '@stories/PaperWheelPrototype/model';
import { LeafPrint } from '@stories/PaperWheelPrototype/art/TeaLeaf';
import { Hub, Rim, Peg } from '@stories/PaperWheelPrototype/art/Mechanism';
import { FamilyRim, Leaf, Word, Arc, Subgroup } from '@stories/PaperWheelPrototype/art/Rings';
import s from '@stories/PaperWheelPrototype/Sheet.module.css';

type Row = { dial: Dial; band: Band };
function Register({ dial, band }: Row) {
  const { family, groups, angle, span } = band;
  const { compact } = dial;
  const rim = compact ? 406 : 425;
  const base = compact ? 134 : 91;
  const to = compact ? rim : 246;
  const sections = groups.map(({ group, center, width }, i) => {
    const active = group === dial.group;
    const pitch = width / group.aromas.length;
    const pips = group.aromas.map((note, j) => (
      <circle
        key={note.seed}
        cx={(j - (group.aromas.length - 1) / 2) * 3.7}
        r="1.25"
        fill={dial.picks.includes(note.seed) ? 'currentColor' : 'none'}
        stroke="currentColor"
      />
    ));
    const leaves =
      !compact &&
      group.aromas.map((note, j) => (
        <Leaf
          dial={dial}
          family={family}
          group={group}
          note={note}
          key={note.seed}
          angle={center - width / 2 + (j + 0.5) * pitch}
          span={pitch}
        />
      ));
    return (
      <g key={group.name[0]}>
        <Subgroup dial={dial} family={family} group={group} angle={center}>
          <path
            d={sector(width - 0.12, base, to, 0)}
            fill={active ? family.deep : group.tint}
            fillOpacity={active ? 1 : 0.47}
          />
          <g fill={active ? 'var(--tt-color-panel)' : 'currentColor'}>
            <Word
              angle={center}
              label={group.name[dial.lang]}
              radius={compact ? 390 : 237}
              alignRim
              room={compact ? 193 : 113}
              size={compact ? 28.5 : 15.4}
              bold={active}
            />
            {compact && <g transform="translate(0 -168)">{pips}</g>}
          </g>
        </Subgroup>
        {leaves}
        {i !== 0 && (
          <path
            transform={rotate(center - width / 2)}
            d={'M0 -' + (base + 2) + 'V-' + rim}
            stroke={family.deep}
            strokeWidth=".95"
            opacity=".8"
            pointerEvents="none"
          />
        )}
      </g>
    );
  });
  return (
    <g>
      <path
        d={sector(span, base, rim, 0)}
        transform={rotate(angle)}
        fill={family.pigment}
        opacity={dial.selected === family ? 0.27 : 0.07}
      />
      {sections}
      <g transform={rotate(angle - span / 2)} stroke="currentColor" pointerEvents="none">
        <path d={'M0 -' + base + 'V-' + rim} strokeWidth="1.8" />
        {!compact && <path d="M-3 -251V-417M3 -251V-417" strokeWidth=".65" />}
      </g>
      <FamilyRim dial={dial} band={band} inner={rim} />
    </g>
  );
}

function Pointer({ dial, band }: Row) {
  const { angle, span, groups, family, index } = band;
  const { compact } = dial;

  if (compact) {
    const active = dial.selected === family;
    const chooseFamily = () => dial.inspect(active ? undefined : family);
    const tabs = groups.map(({ center, width, group }) => {
      const marked = group.aromas.some((note) => dial.picks.includes(note.seed))
        ? family.deep
        : 'none';
      return (
        <g key={group.name[0]} transform={rotate(center - angle)}>
          <path
            d={sector(width - 1, 439, 471, 1)}
            fill={active ? 'var(--tt-color-panel)' : group.tint}
          />
          <circle cy="-455" r="7" stroke={family.deep} fill={marked} strokeWidth="2" />
        </g>
      );
    });
    return (
      <Target
        name={spokenLabel(family.name[dial.lang], family.brief[dial.lang])}
        kind="family"
        angle={angle}
        action={chooseFamily}
        active={active}
      >
        <path
          d={sector(span - 1.6, 171, 475, 3)}
          fill={active ? family.deep : family.pigment}
          fillOpacity={active ? 1 : 0.39}
          stroke="currentColor"
          strokeWidth="2"
        />
        <g
          fill={active ? 'var(--tt-color-panel)' : 'currentColor'}
          color={active ? 'var(--tt-color-panel)' : family.deep}
        >
          <Mark index={index} size={45} y={-213} />
          <Word
            angle={angle}
            radius={338}
            room={180}
            size={34}
            label={family.brief[dial.lang]}
            bold={active}
          />
          {tabs}
        </g>
      </Target>
    );
  }

  const slats = groups.map(({ center, width, group }) => {
    const active = dial.group === group;
    const holes = group.aromas.map((note, j) => (
      <circle
        key={note.seed}
        cy="-396"
        cx={(j - (group.aromas.length - 1) / 2) * 8}
        r="3.1"
        stroke="currentColor"
        strokeWidth="1.2"
        fill={dial.picks.includes(note.seed) ? 'var(--tt-color-error)' : 'var(--tt-color-paper)'}
      />
    ));
    return (
      <Subgroup key={group.name[0]} dial={dial} family={family} group={group} angle={center}>
        <path
          d={sector(width - 0.6, 177, 414, 4)}
          fill={active ? family.deep : group.tint}
          fillOpacity={active ? 1 : 0.35}
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <path
          d={sector(width - 0.7, 379, 414, 3)}
          fill={group.tint}
          stroke="currentColor"
          strokeWidth=".95"
        />
        <g fill={active ? 'var(--tt-color-panel)' : 'currentColor'}>
          <Word
            angle={center}
            radius={292}
            room={159}
            size={20.3}
            label={group.name[dial.lang]}
            bold={active}
          />
          <Peg r={6} y={-193} />
          {holes}
        </g>
      </Subgroup>
    );
  });
  return (
    <g>
      <path
        transform={rotate(angle)}
        d={sector(span, 175, 421, 0)}
        fill={family.pigment}
        opacity=".12"
      />
      {slats}
      <path
        transform={rotate(angle - span / 2)}
        d="M0 -173V-425M-3 -189V-411M3 -189V-411"
        stroke="currentColor"
        strokeWidth="1.15"
        fill="none"
        pointerEvents="none"
      />
      <FamilyRim dial={dial} band={band} inner={422} />
    </g>
  );
}

function Lens({ dial, bands }: { dial: Dial; bands: Band[] }) {
  const family = dial.selected ?? families[2];
  const count = family.groups.flatMap((group) => group.aromas).length;
  const step = 360 / count;
  const edge = dial.compact ? 400 : 416;
  const start = (-step * family.groups[0].aromas.length) / 2;
  const spokes = bands.map(({ family: item, span, angle, index }) => {
    const active = family === item;
    const marked = item.groups.some((group) =>
      group.aromas.some((note) => dial.picks.includes(note.seed)),
    );
    const chooseFamily = () => dial.inspect(item);
    return (
      <Target
        key={index}
        name={spokenLabel(item.name[dial.lang], item.brief[dial.lang])}
        kind="family"
        angle={angle}
        action={chooseFamily}
        active={active}
      >
        <path
          d={sector(span - 0.8, 73, 253, 1)}
          stroke="currentColor"
          strokeWidth="1.1"
          fill={active ? item.deep : item.pigment}
          fillOpacity={active ? 1 : 0.56}
        />
        <g fill={active ? 'var(--tt-color-panel)' : 'currentColor'}>
          <Word
            angle={angle}
            radius={161}
            room={142}
            size={dial.compact ? 29 : 19.8}
            label={item.brief[dial.lang]}
            bold={active}
          />
          {marked ? (
            <path
              d="M0 -249L7 -241L0 -233L-7 -241Z"
              fill="var(--tt-color-error)"
              stroke="var(--tt-color-panel)"
            />
          ) : (
            <Peg r={4.6} y={-241} />
          )}
        </g>
      </Target>
    );
  });
  const marks = sequence(96).map((i) => (
    <path
      key={i}
      d={i % 6 === 3 ? 'M0 -255V-266' : 'M0 -259V-264'}
      stroke="currentColor"
      transform={rotate(i * 3.75)}
    />
  ));
  const groups = family.groups.map((group, i) => {
    const span = group.aromas.length * step;
    const from = start + step * family.groups.slice(0, i).flatMap((part) => part.aromas).length;
    const center = from + span / 2;
    const active = dial.group === group;
    const notes = group.aromas.map((note, i) => (
      <Leaf
        key={note.seed}
        dial={dial}
        family={family}
        group={group}
        note={note}
        angle={from + (i + 0.5) * step}
        span={step}
        large
      />
    ));
    return (
      <g key={group.name[0]}>
        <Subgroup dial={dial} family={family} group={group} angle={center}>
          <path
            d={sector(span - 0.3, edge, 480, 0)}
            stroke="currentColor"
            strokeWidth="1.65"
            fill={active ? family.deep : group.tint}
            fillOpacity={active ? 1 : 0.68}
          />
          <g fill={active ? 'var(--tt-color-panel)' : 'currentColor'}>
            <Arc
              angle={center}
              span={span - 3}
              size={dial.compact ? 35 : 25}
              radius={(edge + 480) / 2}
              label={group.name[dial.lang]}
            />
          </g>
        </Subgroup>
        {notes}
        <g transform={rotate(from)} stroke="currentColor" fill="none" pointerEvents="none">
          <path
            d={'M0 -267V-' + edge + 'M-4 -276V-' + (edge - 7) + 'M4 -276V-' + (edge - 7)}
            strokeWidth="1.55"
          />
          <Peg y={-edge} r={6} />
        </g>
      </g>
    );
  });
  return (
    <g>
      {spokes}
      <circle r="259" stroke="currentColor" fill="none" strokeWidth="1.8" />
      {marks}
      {groups}
    </g>
  );
}

export function Plate({ dial }: { dial: Dial }) {
  const { plate, compact } = dial;
  const bands = bandPlan(plate, compact);
  const band = bands.find((row) => row.family === dial.selected);
  const pointing = band?.groups.find((row) => row.group === dial.group);
  const direction = (!compact ? pointing?.center : undefined) ?? band?.angle ?? 0;
  const register = plate === 'silk' || plate === 'leaf';
  const Row = register ? Register : Pointer;
  const radius = plate === 'lens' ? 70 : plate === 'pointer' ? 165 : compact ? 130 : 88;
  // Touch snap can land on an adjacent sector. Keep the actual initial hit until click.
  const touch = useRef<SVGGElement | null>(null);
  function remember(e: PointerEvent<SVGSVGElement>) {
    touch.current =
      e.pointerType === 'touch'
        ? (document.elementFromPoint(e.clientX, e.clientY)?.closest<SVGGElement>('g[data-tier]') ??
          null)
        : null;
  }
  function tap(e: MouseEvent<SVGSVGElement>) {
    const target = touch.current;
    touch.current = null;

    if (
      !target?.isConnected ||
      !e.detail ||
      !(e.target instanceof SVGElement) ||
      target.contains(e.target)
    ) {
      return;
    }

    e.stopPropagation();
    target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }
  const cancelTap = () => {
    touch.current = null;
  };
  const drawing =
    plate === 'lens' ? (
      <Lens dial={dial} bands={bands} />
    ) : (
      bands.map((b) => <Row key={b.index} band={b} dial={dial} />)
    );
  return (
    <svg
      className={s.plate}
      viewBox="-502 -502 1004 1004"
      role="group"
      data-plate={plate}
      aria-label={['Aroma wheel', 'Коло ароматів', 'Kolo vůní'][dial.lang]}
      onPointerDown={remember}
      onPointerCancel={cancelTap}
      onClickCapture={tap}
    >
      {drawing}
      {register && !compact && (
        <circle r="246" stroke="currentColor" fill="none" strokeWidth="1.6" pointerEvents="none" />
      )}
      {plate === 'leaf' ? (
        <LeafPrint radius={radius} />
      ) : (
        <>
          <Hub
            radius={radius}
            offset={direction / 2}
            arm={plate === 'pointer' ? direction : undefined}
          />
          <Rim count={compact ? 96 : 192} />
        </>
      )}
    </svg>
  );
}
