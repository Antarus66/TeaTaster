import { useId } from 'react';
import { ArcLabel } from '@/design-system';
import { band } from '@/design-system/wheels/designs/GlazedCup/Minimalist/band';
import { Target } from '@/design-system/wheels/designs/GlazedCup/Flowing/controls/Target';
import { Note } from '@/design-system/wheels/designs/GlazedCup/Flowing/controls/Note';
import type {
  Drawing,
  Section,
  Wedge,
} from '@/design-system/wheels/designs/GlazedCup/Flowing/types';
import {
  charcoal,
  deep,
  ink,
  silk,
} from '@/design-system/wheels/designs/GlazedCup/Flowing/glaze/ink';
import { Rim } from '@/design-system/wheels/designs/GlazedCup/Flowing/glaze/Rim';
import { shoulder } from '@/design-system/wheels/designs/GlazedCup/Flowing/glaze/Surface';

type BandProps = { chart: Drawing; position: Wedge };
type SectionProps = BandProps & { part: Section };
type RadialProps = {
  angle: number;
  radius: number;
  size: number;
  label: string;
  max: number;
  weight: number;
};

function Radial({ angle, radius, size, label, max, weight }: RadialProps) {
  const flip = Math.sin((angle * Math.PI) / 180) < 0;
  const length = label.length * size * 0.51 > max ? max : undefined;
  return (
    <text
      transform={`translate(0 ${-radius}) rotate(${flip ? 90 : -90})`}
      dominantBaseline="central"
      textAnchor="middle"
      fontSize={size}
      fontWeight={weight}
      textLength={length}
      lengthAdjust="spacingAndGlyphs"
      pointerEvents="none"
    >
      {label}
    </text>
  );
}

function Header({ chart, position }: BandProps) {
  const id = useId();
  const { compact, rim } = chart.layout;
  const { family, parts, angle, span } = position;
  const { inspection, choices } = chart;
  const from = rim + (compact ? 6 : 4);
  const to = 488;
  const radius = (from + to) / 2;
  const selected = parts.some((part) => part.group.id === inspection?.groupId);
  const recorded = parts.some((part) =>
    part.leaves.some(({ node }) => choices.selected.includes(node.id)),
  );
  const label = family.label(chart.language);
  const caption = label.toUpperCase();
  const length = Math.min(
    (Math.PI * span * radius) / 180 - 8,
    caption.length * (compact ? 27 : 22) * 0.51,
  );

  function open(trigger: SVGGElement) {
    if (!inspection) return;

    if (selected) {
      inspection.close();
      return;
    }

    const remembered =
      !inspection.groupId && parts.find((part) => part.group.id === inspection.lastGroupId);
    inspection.open((remembered || parts[0]).group.id, trigger);
  }

  return (
    <Target
      tier="family"
      id={family.id}
      angle={angle}
      label={label}
      active={selected}
      activate={inspection ? open : undefined}
    >
      <path d={band(from, to, span, 0)} fill="transparent" />
      <defs>
        <Rim id={id} pigment={family.getColor()} />
      </defs>
      <path d={band(from, to, span - 0.75, 5)} fill={`url(#${id})`} />
      {selected && <path d={band(to - 7, to, span * 0.78)} fill={ink} />}
      <g fill={ink}>
        {!chart.miniature && (
          <ArcLabel
            label={caption}
            radius={radius}
            size={compact ? 29 : 22}
            length={length}
            reverse={Math.cos((angle * Math.PI) / 180) < 0}
            weight={selected ? 700 : 550}
          />
        )}
        {recorded && <circle cy={-from - 10} r={4.5} />}
      </g>
    </Target>
  );
}

function Subgroup({ chart, position, part }: SectionProps) {
  const { inspection, layout, choices } = chart;
  const { compact, split } = layout;
  const { group, angle, span } = part;
  const from = shoulder(layout);
  const active = group.id === inspection?.groupId;
  const label = group.label(chart.language);
  const picked =
    compact &&
    part.leaves
      .filter(({ node }) => choices.selected.includes(node.id))
      .map((leaf) => (
        <circle
          key={leaf.node.id}
          transform={`rotate(${leaf.angle - angle})`}
          cy={-split + 10}
          r={4.5}
        />
      ));

  function open(trigger: SVGGElement) {
    if (active) inspection?.close();
    else inspection?.open(group.id, trigger);
  }
  return (
    <Target
      tier="group"
      id={group.id}
      label={label}
      angle={angle}
      active={active}
      activate={inspection ? open : undefined}
    >
      <path
        d={band(from, split, span, 0)}
        fill={active ? deep(position.family.getColor()) : 'transparent'}
      />
      <g fill={active ? silk : charcoal}>
        <Radial
          label={label}
          radius={(from + split) / 2}
          angle={angle}
          max={split - from - (compact ? 34 : 14)}
          weight={active ? 700 : 580}
          size={compact ? 29 : 16}
        />
        {picked}
      </g>
    </Target>
  );
}

function Notes({ chart, position, part }: SectionProps) {
  const { layout, choices, language, miniature } = chart;
  const { rim, split } = layout;
  const accent = deep(position.family.getColor());
  return part.leaves.map(({ node, span, angle }) => {
    const active = choices.selected.includes(node.id);
    return (
      <Note key={node.id} chart={chart} node={node} angle={angle}>
        <path d={band(split, rim, span, 0)} fill={active ? accent : 'transparent'} />
        {!miniature && (
          <g fill={active ? silk : charcoal}>
            <Radial
              label={node.label(language)}
              radius={(rim + split) / 2}
              size={15}
              angle={angle}
              max={rim - split - 19}
              weight={active ? 700 : 450}
            />
          </g>
        )}
      </Note>
    );
  });
}

export function Bands({ chart, position }: BandProps) {
  const groups = position.parts.map((part) => (
    <g key={part.group.id}>
      {!chart.miniature && <Subgroup chart={chart} position={position} part={part} />}
      {!chart.layout.compact && <Notes chart={chart} position={position} part={part} />}
    </g>
  ));

  return (
    <g>
      <Header chart={chart} position={position} />
      {groups}
    </g>
  );
}
