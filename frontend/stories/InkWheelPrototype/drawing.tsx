import { useId, type KeyboardEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { Aroma, AromaTree } from '@/shared/models/wheel';

import styles from '@stories/InkWheelPrototype/InkWheel.module.css';

export type Handle = {
  chosen: (item: Aroma) => boolean;
  pick: (item: Aroma) => void;
  strength: (item: Aroma) => void;
};
export type DialProps = Handle & {
  families: AromaTree[];
  small: boolean;
  active?: AromaTree;
  choose: (family: AromaTree) => void;
};

export function pigment(group: AromaTree) {
  if (group.ring === 'character') return 'var(--tt-wheel-blush)';

  if (group.ring === 'taste') return 'var(--tt-color-line)';

  return group.color;
}

export function point(radius: number, angle: number) {
  const rad = (angle * Math.PI) / 180;
  return [radius * Math.sin(rad), -radius * Math.cos(rad)]
    .map((value) => +value.toFixed(2))
    .join(',');
}

export function arc(radius: number, start: number, end: number) {
  return `M${point(radius, start)}A${radius},${radius} 0 ${Math.abs(end - start) > 180 ? 1 : 0} ${end > start ? 1 : 0} ${point(radius, end)}`;
}

export function sector(inner: number, outer: number, start: number, end: number) {
  return arc(outer, start, end) + 'L' + arc(inner, end, start).slice(1) + 'Z';
}

// Separate, slightly irregular passes keep the edge of a wash soft against the paper.
export function Wash({
  inner,
  outer,
  from,
  to,
  ink,
}: {
  inner: number;
  outer: number;
  from: number;
  to: number;
  ink: string;
}) {
  const passes = [0, 1, 2, 3].map((pass) => {
    const length = Math.ceil(((to - from) * outer) / 75);
    const edge = Array.from({ length: length + 1 }, (_, i) => {
      const theta = to - ((to - from) * i) / length;
      const ripple =
        3 * Math.sin(theta * 0.52 + pass) +
        1.2 * Math.sin(theta * 1.7) +
        1.6 * Math.sin(theta * 17 + 2 * pass);
      return point(inner + pass * 4 + ripple, theta);
    });
    return (
      <path
        key={pass}
        d={arc(outer - pass * 0.56, from, to) + 'L' + edge.join(' ') + 'Z'}
        opacity={0.1 + pass * 0.024}
      />
    );
  });
  return (
    <g fill={ink} pointerEvents="none">
      {passes}
    </g>
  );
}

export function Label({
  text,
  angle,
  radius,
  span,
  font,
}: {
  text: string;
  angle: number;
  radius: number;
  span: number;
  font: number;
}) {
  const id = useId();
  const upright = Math.cos((angle * Math.PI) / 180) >= -0.01;
  const half = upright ? span / 2 : -span / 2;
  const baseline = radius - (upright ? 1 : -1) * font * 0.32;
  const path = arc(baseline, angle - half, angle + half);
  return (
    <>
      <defs>
        <path id={id} d={path} />
      </defs>
      <text fontSize={font} textAnchor="middle">
        <textPath href={'#' + id} startOffset="50%">
          {text}
        </textPath>
      </text>
    </>
  );
}

type SegmentProps = {
  item: AromaTree | Aroma;
  selected: boolean;
  activate: () => void;
  children: ReactNode;
  hold?: () => void;
  mark?: boolean;
};

export function Segment({ item, selected, activate, hold, children, mark }: SegmentProps) {
  const { i18n } = useTranslation();
  const press = (event: KeyboardEvent<SVGGElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();

      if (event.shiftKey && hold) hold();
      else activate();
    }
  };
  return (
    <g
      role="button"
      className={styles.segment}
      tabIndex={0}
      aria-label={item.label(i18n.language)}
      aria-pressed={selected}
      data-leaf={mark ? item.id : undefined}
      data-family={mark ? undefined : item.id}
      onClick={activate}
      onKeyDown={press}
    >
      {children}
    </g>
  );
}

export function RadialText({
  angle,
  radius,
  text,
  font,
  space,
  centered = false,
  line = 0,
}: {
  angle: number;
  radius: number;
  text: string;
  font: number;
  space: number;
  centered?: boolean;
  line?: number;
}) {
  const left = Math.sin((angle * Math.PI) / 180) < 0;
  const estimated =
    Array.from(text).reduce(
      (w, letter) =>
        w + (/[ilI.,' ]/.test(letter) ? 0.26 : /[A-ZА-ЯІЇЄmw]/.test(letter) ? 0.64 : 0.51),
      0,
    ) * font;
  const fitted = estimated > space ? space : undefined;
  return (
    <text
      transform={`rotate(${angle}) translate(0 ${-radius}) rotate(${left ? 90 : -90})`}
      textAnchor={centered ? 'middle' : left ? 'start' : 'end'}
      y={font * 0.31 + line}
      textLength={fitted}
      lengthAdjust="spacingAndGlyphs"
      fontSize={font}
    >
      {text}
    </text>
  );
}
