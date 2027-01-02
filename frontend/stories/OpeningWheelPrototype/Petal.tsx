import { Fragment, type CSSProperties } from 'react';
import { AromaTree, rimLines, type Aroma } from '@/shared/models/wheel';
import { Target } from '@/design-system/wheels/designs/Shino/wheel/Shino/marks/Target';
import { Word } from '@/design-system/wheels/designs/Shino/wheel/Shino/marks/Word';
import { useLabels } from '@stories/MobileWheelPrototype/sample';
import { Mark, green, ink, paper, sector } from '@stories/TurningQuarterPrototype/Study';
import styles from '@stories/OpeningWheelPrototype/opening.module.css';

type Props = {
  node: AromaTree | Aroma;
  angle: number;
  width: number;
  selected: string[];
  onChoose: (trigger: SVGGElement) => void;
  rim: boolean;
  highlighted: boolean;
  opening?: { bearing: number; sweep: number };
};

export function Petal({
  node,
  angle,
  width,
  selected,
  onChoose,
  rim,
  highlighted,
  opening,
}: Props) {
  const { lang } = useLabels();
  const label = node.label(lang);
  const note = node instanceof AromaTree ? undefined : node;
  const marked = note
    ? selected.includes(note.id)
    : node instanceof AromaTree && node.leaves().some(({ id }) => selected.includes(id));
  const room = width <= 90 ? 260 : 405;
  const lines = rimLines(label, label.length > (rim ? 12 : room / 24));
  const delta = opening ? ((opening.bearing - angle + 540) % 360) - 180 : 0;
  const fold: CSSProperties & { '--fold-angle': string; '--fold-width': number } = {
    '--fold-angle': delta + 'deg',
    '--fold-width': opening ? Math.max(0.13, Math.min(1, opening.sweep / width)) : 1,
  };
  const caption = lines.map((line, i) => {
    const shift = (i - (lines.length - 1) / 2) * (rim ? 31 : 54);
    return rim ? (
      <Fragment key={line}>
        {i > 0 && ' '}
        <g transform={`translate(${shift} 0)`}>
          <Word
            label={line}
            radius={angle < 45 || angle > 135 ? 230 : 290}
            angle={angle}
            room={235}
            size={29}
            bold={highlighted}
          />
        </g>
      </Fragment>
    ) : (
      <Fragment key={line}>
        {i > 0 && ' '}
        <text
          x="0"
          y={shift}
          dominantBaseline="central"
          textAnchor="middle"
          fontSize={width <= 52 ? 37 : 49}
          fontWeight={marked && note ? 700 : 550}
          textLength={line.length * 25 > room ? room : undefined}
          lengthAdjust="spacingAndGlyphs"
        >
          {line}
        </text>
      </Fragment>
    );
  });

  return (
    <g className={opening && styles.unfold} style={opening && fold}>
      <Target
        tier={note ? 'note' : rim ? 'family' : 'group'}
        chart={{}}
        angle={angle}
        note={note}
        label={label}
        active={note ? marked : highlighted}
        choose={onChoose}
      >
        <path
          d={sector(width, rim ? 113 : 138, 484)}
          fill={node.getColor()}
          fillOpacity={note && marked ? 0.91 : highlighted ? 0.79 : 0.54}
          stroke={note && marked ? ink : 'none'}
          strokeWidth={4}
        />
        {rim && (
          <path
            d={sector(width, 420, 484)}
            fill={highlighted ? green : node.getColor()}
            fillOpacity=".87"
          />
        )}
        {rim ? (
          caption
        ) : (
          <g transform={`translate(0 -307) rotate(${-angle})`} pointerEvents="none">
            {caption}
          </g>
        )}
        {marked && <Mark radius={rim ? 143 : 406} angle={angle} />}
        {!note && (
          <path
            d="M-9-452L0-461L9-452"
            fill="none"
            stroke={highlighted ? paper : ink}
            strokeWidth={3}
            pointerEvents="none"
          />
        )}
      </Target>
    </g>
  );
}
