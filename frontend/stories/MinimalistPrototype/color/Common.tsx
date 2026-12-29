import { parent } from '@stories/IndependentWheelPrototype/data/edition';
import { Curve, Radial, Target, sector } from '@stories/IndependentWheelPrototype/art/Segments';
import {
  type Drawing,
  type Position,
  type Note,
  arcLength,
  hasPick,
  rotate,
} from '@stories/MinimalistPrototype/model';
import { FamilyTarget } from '@stories/MinimalistPrototype/Elements';
import { useTones } from '@stories/MinimalistPrototype/color/tones';

export type BandProps = Drawing & { position: Position; from: number; to: number };

export function Badge({ chart, r = 95, light = false }: Drawing & { r?: number; light?: boolean }) {
  const { pigment, tone, deep, silk } = useTones();
  const { family, lang, picks } = chart;
  const caption = family.brief[lang];
  const visible = picks.slice(0, 7);
  const dots = visible.map((note, i) => (
    <circle
      key={note[0]}
      cx={(i - (visible.length - 1) / 2) * 17}
      cy={32}
      r={6.25}
      stroke={silk}
      strokeWidth={1}
      fill={pigment(parent(note))}
    />
  ));
  const color = light ? deep(family) : silk;
  return (
    <g pointerEvents="none">
      <circle r={r} fill={light ? tone(family, 0.14) : deep(family)} />
      <g transform={'scale(' + r / 100 + ')'} fill={color} textAnchor="middle">
        <text
          y={picks.length ? 0 : 10}
          fontWeight={550}
          fontSize={30}
          textLength={caption.length > 8 ? 150 : undefined}
          lengthAdjust="spacingAndGlyphs"
        >
          {caption}
        </text>
        {dots}
      </g>
    </g>
  );
}

export function HeaderBand({
  chart,
  position,
  from,
  to,
  reverse = false,
  round = 0,
  large = false,
  rim,
}: BandProps & {
  reverse?: boolean;
  round?: number;
  large?: boolean;
  rim?: { fill: string; ink: string };
}) {
  const { tone, deep, silk, charcoal } = useTones();
  const { family, angle, span } = position;
  const chosen = !chart.overview?.visible && family === chart.family;
  const radius = (from + to) / 2;
  const fill = rim?.fill ?? (reverse ? deep(family) : tone(family, 0.87));
  const fg = rim?.ink ?? (reverse ? silk : charcoal);
  return (
    <FamilyTarget chart={chart} position={position} from={from} to={to}>
      <path d={sector(span - (round ? 0.75 : 0.22), from, to, round)} fill={fill} />
      {chosen && <path d={sector(span * 0.78, to - 7, to, 2)} fill={fg} />}
      <g fill={fg}>
        <Curve
          label={family.brief[chart.lang].toUpperCase()}
          angle={angle}
          radius={radius}
          max={arcLength(span, radius) - 8}
          size={large ? 27 : radius < 300 ? 20 : 22}
          weight={chosen ? 700 : 550}
        />
        {hasPick(chart, family) && <circle cy={-from - 10} r={4.5} />}
      </g>
    </FamilyTarget>
  );
}

export function Aroma({
  chart,
  position,
  from,
  to,
  note,
  shade,
  edge = false,
  night = false,
  size = 15.4,
  space = 0,
}: BandProps & {
  note: Note;
  shade: string;
  edge?: boolean;
  night?: boolean;
  size?: number;
  space?: number;
}) {
  const { deep, silk, charcoal } = useTones();
  const { name, group, angle, span } = note;
  const text = name[chart.lang];
  const picked = chart.picks.includes(name);
  const select = () => {
    chart.open(position.family, group);
    chart.pick(name);
  };
  const flip = Math.sin((angle * Math.PI) / 180) < 0;
  const limit = to - from - 19;
  const fit = text.length * size * 0.57 > limit ? limit : undefined;
  const foreground = night !== picked ? silk : charcoal;
  return (
    <Target name={text} kind="note" active={picked} angle={angle} action={select}>
      <path
        d={sector(span - space, from, to, space ? 1.5 : 0)}
        fill={picked ? (night ? silk : deep(position.family)) : shade}
      />
      <g fill={foreground}>
        {edge ? (
          <text
            transform={'translate(0 ' + (12 - to) + ') ' + rotate(flip ? 90 : -90)}
            textAnchor={flip ? 'start' : 'end'}
            dominantBaseline="central"
            fontSize={size}
            textLength={fit}
            lengthAdjust="spacingAndGlyphs"
            fontWeight={picked ? 700 : 450}
          >
            {text}
          </text>
        ) : (
          <Radial
            label={text}
            radius={(from + to) / 2}
            size={size}
            angle={angle}
            max={limit}
            weight={picked ? 700 : 450}
          />
        )}
      </g>
    </Target>
  );
}
