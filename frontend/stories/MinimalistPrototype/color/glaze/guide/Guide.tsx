import { memo, useId } from 'react';
import { Radial, Target, sector } from '@stories/IndependentWheelPrototype/art/Segments';
import { Face } from '@stories/MinimalistPrototype/Elements';
import { type Drawing, rotate } from '@stories/MinimalistPrototype/model';
import { Aroma, HeaderBand } from '@stories/MinimalistPrototype/color/Common';
import { GlazeCenter } from '@stories/MinimalistPrototype/color/Spectrum';
import { botanical } from '@stories/MinimalistPrototype/color/preview/botanical';
import { Rim, ink } from '@stories/MinimalistPrototype/color/glaze/Rim';
import { Surface } from '@stories/MinimalistPrototype/color/glaze/Bowl';
import { baseHighlight } from '@stories/MinimalistPrototype/color/glaze/surface';
import { flowingWash } from '@stories/MinimalistPrototype/color/glaze/guide/flow';
import {
  layouts,
  type Layout,
  type Section,
  type Wedge,
} from '@stories/MinimalistPrototype/color/glaze/guide/layout';
import s from '@stories/MinimalistPrototype/color/Color.module.css';

type Scale = { layout: Layout };
type WashProps = Scale & { flowing: boolean };
type BandProps = Drawing & Scale & { position: Wedge };

function shoulder(layout: Layout) {
  return layout.well + (layout.rim - layout.well) * baseHighlight;
}

// A transparent layer carries each hue through its aromas and fades at the reflection.
const Wash = memo(function Wash({ layout, flowing }: WashProps) {
  const prefix = useId();
  const { rim, split, compact } = layout;
  const start = shoulder(layout);
  const fields = layout.families.flatMap(({ parts, index }) =>
    parts.map((part, i) => {
      const id = prefix + index + '-' + i;
      const shape = flowing
        ? flowingWash(parts, i, start - 12, rim, compact)
        : sector(part.span + 0.06, start - 12, rim, 0);
      return (
        <g key={id} transform={rotate(part.angle)}>
          <defs>
            <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={rim}>
              <stop offset={(start - 12) / rim} stopColor={part.tint} stopOpacity="0" />
              <stop offset={(start + 23) / rim} stopColor={part.tint} stopOpacity="0.62" />
              <stop offset={(split - 12) / rim} stopColor={part.tint} stopOpacity="0.79" />
              <stop offset={split / rim} stopColor={part.tint} stopOpacity="0.62" />
              {!compact && (
                <stop offset={(split + 5) / rim} stopColor={part.tint} stopOpacity="0.24" />
              )}
              {!compact && <stop offset="0.86" stopColor={part.tint} stopOpacity="0.32" />}
              {!compact && <stop offset="1" stopColor={part.tint} stopOpacity="0.15" />}
            </radialGradient>
          </defs>
          <path d={shape} fill={'url(#' + id + ')'} />
        </g>
      );
    }),
  );

  if (!flowing) return <g>{fields}</g>;

  // Diffuse just the layer of pigment, below the family lines and lettering.
  return (
    <g>
      <defs>
        <filter id={prefix} colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={compact ? 2.05 : 1.45} />
        </filter>
      </defs>
      <g filter={'url(#' + prefix + ')'}>{fields}</g>
    </g>
  );
});

function Subgroup({ chart, layout, position, part }: BandProps & { part: Section }) {
  const { family } = position;
  const { compact, split } = layout;
  const { group, angle, span } = part;
  const from = shoulder(layout);
  const selected = !chart.overview?.visible && chart.group === group;
  const recorded = chart.picks.includes(group.name);
  const label = group.name[chart.lang];
  function open() {
    if (selected) chart.overview?.show();
    else chart.open(family, group);
  }
  const picked = part.leaves
    .filter((note) => chart.picks.includes(note.name))
    .map((note) => (
      <circle key={note.name[0]} transform={rotate(note.angle - angle)} cy={-split + 10} r={4.5} />
    ));
  return (
    <Target name={label} action={open} active={selected} kind="group" angle={angle}>
      <path
        d={sector(span, from, split, 0)}
        fill={selected ? botanical.deep(family) : 'transparent'}
      />
      <g fill={selected ? botanical.silk : botanical.charcoal}>
        <Radial
          label={label}
          radius={(from + split) / 2}
          size={compact ? 29 : 16}
          angle={angle}
          max={split - from - (compact ? 34 : 14)}
          weight={selected ? 700 : 580}
        />
        {compact && picked}
        {recorded && <circle cy={-from - 5} r={compact ? 5 : 3.2} />}
      </g>
    </Target>
  );
}

function Band({ chart, layout, position }: BandProps) {
  const id = useId();
  const { compact, rim, split } = layout;
  const groups = position.parts.map((part) => {
    const notes = compact
      ? null
      : part.leaves.map((note) => (
          <Aroma
            key={note.name[0]}
            chart={chart}
            position={position}
            note={note}
            from={split}
            to={rim}
            size={15}
            shade="transparent"
          />
        ));
    return (
      <g key={part.group.name[0]}>
        <Subgroup chart={chart} position={position} part={part} layout={layout} />
        {notes}
      </g>
    );
  });
  return (
    <g>
      <defs>
        <Rim id={id} position={position} finish="Confluence" />
      </defs>
      {groups}
      <HeaderBand
        chart={chart}
        position={position}
        from={rim + (compact ? 6 : 4)}
        to={488}
        round={5}
        rim={{ fill: 'url(#' + id + ')', ink }}
        large={compact}
      />
    </g>
  );
}

function GroupCaption({ chart, radius }: Drawing & { radius: number }) {
  const { group, family, lang } = chart;
  const title = group.name[lang];
  const space = title.indexOf(' ');
  const lines =
    title.length > 10 && space > 0 ? [title.slice(0, space), title.slice(space + 1)] : [title];
  const caption = lines.map((line, i) => (
    <text
      key={line}
      y={24 + (i - (lines.length - 1) / 2) * 47}
      fontSize={42}
      fontWeight={600}
      textLength={line.length > 11 ? 261 : undefined}
      lengthAdjust="spacingAndGlyphs"
    >
      {line}
    </text>
  ));
  const familyName = family.brief[lang].toUpperCase();
  return (
    <g fill={botanical.silk} textAnchor="middle" dominantBaseline="central" pointerEvents="none">
      <circle r={radius} fill={botanical.deep(family)} />
      <text
        y={-31 - (lines.length - 1) * 25}
        fontSize={28}
        textLength={familyName.length > 11 ? 230 : undefined}
        lengthAdjust="spacingAndGlyphs"
      >
        {familyName}
      </text>
      {caption}
    </g>
  );
}

function Dial({ chart, layout, flowing }: Drawing & WashProps) {
  const { compact, well } = layout;
  const wedges = layout.families.map((position) => (
    <Band chart={chart} position={position} layout={layout} key={position.index} />
  ));
  return (
    <g className={compact ? s.small : s.large}>
      <Surface
        finish="Confluence"
        dividers="families"
        chart={chart}
        compact={compact}
        layout={layout}
      >
        <Wash layout={layout} flowing={flowing} />
      </Surface>
      {wedges}
      {!chart.overview?.visible &&
        (compact ? (
          <GroupCaption chart={chart} radius={well - 5} />
        ) : (
          <g transform={'scale(' + (well - 4) / 201 + ')'}>
            <GlazeCenter chart={chart} />
          </g>
        ))}
    </g>
  );
}

export function guide(version: 'full' | 'fruit' | 'flowing') {
  const { desktop, phone } = layouts(version !== 'full');
  const flowing = version === 'flowing';
  return function AromaGuide({ chart }: Drawing) {
    return (
      <Face chart={chart}>
        <Dial chart={chart} layout={desktop} flowing={flowing} />
        <Dial chart={chart} layout={phone} flowing={flowing} />
      </Face>
    );
  };
}
