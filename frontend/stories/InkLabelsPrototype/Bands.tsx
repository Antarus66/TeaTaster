import { useId, type KeyboardEvent, type ReactNode } from 'react';
import { ArcLabel } from '@/design-system';
import { AromaTree, layout } from '@/shared/models/wheel';
import { editionSample } from '@stories/tasting/wheelCatalog';
import {
  polar,
  rad,
  series,
  sector,
  paper,
  soot,
} from '@/design-system/wheels/rendering/Illustrated/art/geometry';
import s from '@stories/InkLabelsPrototype/InkLabels.module.css';

export type Treatment = 'flow' | 'rim' | 'reader';
const tree = editionSample('brush').tree;
export const families = tree.children.filter((node) => node instanceof AromaTree);
const { step, outer } = layout(tree);

type Props = {
  treatment: Treatment;
  compact: boolean;
  language: string;
  selected: string[];
  active?: AromaTree;
  choose: (family: AromaTree) => void;
  open: (group: AromaTree) => void;
};

// Follow the quadratic bend of the printed currents, including the offset
// between a quartet's inner end and its position on the outer rim.
const bend = (r: number) => 46 * ((425 - r) / 300) ** 2;

function curve(angle: number, inner: number, outer: number) {
  return series(37)
    .map((i) => {
      const r = inner + ((outer - inner) * i) / 36;
      return polar(angle + bend(r), r);
    })
    .join(' ');
}

function channel(angle: number, half: number, inner: number, outer: number) {
  return 'M' + curve(angle - half, inner, outer) + ' L' + curve(angle + half, outer, inner) + 'Z';
}

function Lettering({
  angle,
  inner,
  outer,
  size,
  label,
  limit,
}: {
  angle: number;
  inner: number;
  outer: number;
  size: number;
  label: string;
  limit: number;
}) {
  const id = useId();
  const reverse = Math.sin((angle - 7) * rad) < 0;
  const path = reverse ? curve(angle, outer, inner) : curve(angle, inner, outer);
  return (
    <>
      <defs>
        <path id={id} d={'M' + path} />
      </defs>
      <text
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={size}
        textLength={label.length * size * 0.53 > limit ? limit : undefined}
        lengthAdjust="spacingAndGlyphs"
      >
        <textPath href={'#' + id} startOffset="50%">
          {label}
        </textPath>
      </text>
    </>
  );
}

function Band({
  node,
  language,
  activate,
  expanded,
  children,
}: {
  node: AromaTree;
  language: string;
  activate?: (node: AromaTree) => void;
  expanded?: boolean;
  children: ReactNode;
}) {
  const select = () => activate?.(node);
  function key(event: KeyboardEvent<SVGGElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      select();
    }
  }

  return (
    <g
      className={s.band}
      data-category={node.id}
      aria-label={node.label(language)}
      role={activate ? 'button' : 'img'}
      tabIndex={activate ? 0 : undefined}
      aria-expanded={expanded}
      onClick={activate && select}
      onKeyDown={activate && key}
    >
      {children}
    </g>
  );
}

type Part = Props & { node: AromaTree; angle: number; span: number };

function Flow({ node, angle, span, language, open, compact, selected }: Part) {
  const radius = compact ? 419 : 233;
  const marked = compact && node.leaves().some((leaf) => selected.includes(leaf.id));
  const path = channel(angle, span * 0.478, 117, radius);
  return (
    <Band node={node} language={language} activate={compact ? open : undefined}>
      <path d={path} fill={paper} />
      <path d={path} fill={node.getColor()} fillOpacity={compact ? 0.58 : 0.36} />
      <Lettering
        angle={angle}
        inner={compact ? 160 : 126}
        outer={radius - 6}
        size={compact ? 34 : 17.5}
        label={node.label(language)}
        limit={compact ? 248 : 116}
      />
      {marked && <circle cx={polar(angle, 406)[0]} cy={polar(angle, 406)[1]} r="7" fill={soot} />}
    </Band>
  );
}

function lines(label: string) {
  const words = label.split(' ');

  if (label.length <= 9 || words.length < 2) return [label];

  const split = words.length === 3 && words[0].length < words[2].length ? 2 : 1;
  return [words.slice(0, split).join(' '), words.slice(split).join(' ')];
}

function Rim({ node, angle, span, language, selected }: Part) {
  const reverse = Math.cos(angle * rad) < 0;
  const parts = lines(node.label(language));
  const names = parts.map((label, index) => {
    const radius = 400 + ((parts.length - 1) / 2 - index) * (reverse ? -17 : 17);
    return (
      <ArcLabel
        key={index}
        label={label}
        radius={radius}
        size={16.5}
        weight={600}
        reverse={reverse}
        length={Math.min(label.length * 8.3, span * rad * radius - 7)}
      />
    );
  });
  const leaves = node.leaves();
  const choices = leaves.map((leaf, i) => {
    const mid = angle + ((i + 0.5) / leaves.length - 0.5) * span;
    return (
      <g key={leaf.id} data-caption={leaf.id} fontWeight={selected.includes(leaf.id) ? 700 : 450}>
        <Lettering
          angle={mid}
          inner={240}
          outer={375}
          label={leaf.label(language)}
          size={12.5}
          limit={126}
        />
      </g>
    );
  });
  return (
    <>
      <g transform={`rotate(${angle})`}>
        <Band node={node} language={language}>
          <path d={sector(379, 421, span * 0.49)} fill={paper} fillOpacity={0.84} />
          <path d={sector(379, 421, span * 0.49)} fill={node.getColor()} fillOpacity={0.38} />
          {names}
        </Band>
      </g>
      {choices}
    </>
  );
}

function Family({ node, angle, span, language, compact, choose, active }: Part) {
  const current = active === node;
  const parts = lines(node.label(language));
  const reverse = Math.cos(angle * rad) < 0;
  const names =
    compact &&
    parts.map((label, i) => (
      <ArcLabel
        key={i}
        label={label}
        radius={380 + ((parts.length - 1) / 2 - i) * (reverse ? -35 : 35)}
        size={34}
        weight={current ? 700 : 500}
        length={Math.min(17 * label.length, 125)}
        reverse={reverse}
      />
    ));
  return (
    <Band node={node} language={language} activate={choose} expanded={current}>
      <path
        d={compact ? sector(309, 468, span * 0.49) : channel(0, span / 2, 175, 233)}
        fill={node.getColor()}
        fillOpacity={current ? 1 : 0.6}
      />
      {compact ? (
        names
      ) : (
        <path
          d={sector(425, 475, span / 2)}
          fill={node.getColor()}
          fillOpacity={current ? 0.35 : 0}
        />
      )}
      {current && (
        <circle
          transform={`rotate(${compact ? 0 : bend(221)})`}
          cy={compact ? -326 : -222}
          r={compact ? 8 : 5}
          fill={soot}
        />
      )}
    </Band>
  );
}

export function Bands(props: Props) {
  const { treatment, compact } = props;
  const Group = compact || treatment === 'flow' ? Flow : Rim;
  const slices = families.map((family) => {
    const spread = family.leaves().length * step;
    const angle = outer.indexOf(family.leaves()[0]) * step + spread / 2;
    const span = spread * 0.96;

    if (treatment === 'reader') {
      return (
        <g key={family.id} transform={`rotate(${angle})`}>
          <Family {...props} node={family} angle={angle} span={span} />
        </g>
      );
    }

    const leaves = family.leaves();
    const groups = family.children.map((node) => {
      if (!(node instanceof AromaTree)) return null;

      const width = node.leaves().length * step * 0.96;
      const offset = leaves.indexOf(node.leaves()[0]) * step * 0.96;
      const center = angle - span / 2 + offset + width / 2;
      return <Group key={node.id} {...props} node={node} angle={center} span={width} />;
    });
    return (
      <g key={family.id}>
        {groups}
        {!compact && (
          <polyline
            points={curve(angle, 234, treatment === 'rim' ? 379 : 421)}
            fill="none"
            stroke={soot}
            strokeOpacity={0.28}
            strokeWidth={1.2}
            pointerEvents="none"
          />
        )}
      </g>
    );
  });
  return (
    <g className={s.layer} data-ink-study={treatment} data-small={compact}>
      {compact && treatment === 'reader' && (
        <circle r={293} strokeWidth={366} stroke={paper} fill="none" />
      )}
      {slices}
    </g>
  );
}
