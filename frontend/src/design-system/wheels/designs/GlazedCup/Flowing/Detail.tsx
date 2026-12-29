import { interpolateRgb } from 'd3';
import type { Drawing, Section } from '@/design-system/wheels/designs/GlazedCup/Flowing/types';
import { charcoal, deep, silk } from '@/design-system/wheels/designs/GlazedCup/Flowing/glaze/ink';
import { Note } from '@/design-system/wheels/designs/GlazedCup/Flowing/controls/Note';

type DetailProps = { chart: Drawing; part: Section };
function GroupCaption({ chart, part, radius }: DetailProps & { radius: number }) {
  const { language } = chart;
  const { group } = part;
  const family = group.parent;

  if (!family) return null;

  const title = group.label(language);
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
  const familyName = family.label(language).toUpperCase();
  return (
    <g fill={silk} textAnchor="middle" dominantBaseline="central" pointerEvents="none">
      <circle r={radius} fill={deep(family.getColor())} />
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

export function Detail({ chart, part }: DetailProps) {
  const { compact, well } = chart.layout;

  if (compact) return <GroupCaption chart={chart} part={part} radius={well - 5} />;

  const { group, leaves } = part;
  const title = group.label(chart.language).toUpperCase();
  const pigment = group.parent?.getColor() ?? group.getColor();
  const ink = deep(pigment);
  const rows = leaves.map(({ node }, i) => {
    const y = (i - (leaves.length - 1) / 2) * (leaves.length > 4 ? 41 : 51) + 23;
    const text = node.label(chart.language);
    const active = chart.choices.selected.includes(node.id);
    const width = Math.abs(y) > 104 ? 232 : 289;
    return (
      <g key={node.id} transform={`translate(0 ${y})`}>
        <Note chart={chart} node={node}>
          <rect
            x={-width / 2}
            y="-20"
            width={width}
            height="40"
            rx="20"
            fill={active ? ink : 'transparent'}
          />
          <text
            fontSize={26}
            textAnchor="middle"
            dominantBaseline="central"
            fill={active ? silk : charcoal}
            textLength={text.length * 15 > width - 27 ? width - 27 : undefined}
            lengthAdjust="spacingAndGlyphs"
          >
            {text}
          </text>
        </Note>
      </g>
    );
  });
  return (
    <g transform={`scale(${(well - 4) / 201})`}>
      <circle r={201} fill={interpolateRgb(silk, pigment)(0.22)} />
      <text
        fill={ink}
        fontWeight={650}
        y={-leaves.length * 17 - 54}
        textAnchor="middle"
        fontSize="19"
        textLength={title.length > 16 ? 199 : undefined}
        lengthAdjust="spacingAndGlyphs"
      >
        {title}
      </text>
      {rows}
    </g>
  );
}
