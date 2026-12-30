import { useId, type KeyboardEvent, type ReactNode } from 'react';
import { AromaTree, layout } from '@/shared/models/wheel';
import { editionSample } from '@stories/tasting/wheelCatalog';
import {
  polar,
  rad,
  series,
  paper,
  soot,
} from '@/design-system/wheels/rendering/Illustrated/art/geometry';
import s from '@stories/InkLabelsPrototype/InkLabels.module.css';

const tree = editionSample('brush').tree;
const families = tree.children.filter((node) => node instanceof AromaTree);
const { step, outer } = layout(tree);

type Props = {
  compact: boolean;
  language: string;
  selected: string[];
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
  children,
}: {
  node: AromaTree;
  language: string;
  activate?: (node: AromaTree) => void;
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

export function Bands(props: Props) {
  const { compact } = props;
  const slices = families.map((family) => {
    const spread = family.leaves().length * step;
    const angle = outer.indexOf(family.leaves()[0]) * step + spread / 2;
    const span = spread * 0.96;

    const leaves = family.leaves();
    const groups = family.children.map((node) => {
      if (!(node instanceof AromaTree)) return null;

      const width = node.leaves().length * step * 0.96;
      const offset = leaves.indexOf(node.leaves()[0]) * step * 0.96;
      const center = angle - span / 2 + offset + width / 2;
      return <Flow key={node.id} {...props} node={node} angle={center} span={width} />;
    });
    return (
      <g key={family.id}>
        {groups}
        {!compact && (
          <polyline
            points={curve(angle, 234, 421)}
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
    <g className={s.layer} data-ink-study="flow" data-small={compact}>
      {slices}
    </g>
  );
}
