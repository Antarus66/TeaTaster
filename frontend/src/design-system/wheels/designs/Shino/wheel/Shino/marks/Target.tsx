import type { KeyboardEvent, MouseEvent, ReactNode } from 'react';
import type { Aroma } from '@/shared/models/wheel';
import s from '@/design-system/wheels/designs/Shino/wheel/Shino/Shino.module.css';

const rotate = (angle: number) => 'rotate(' + angle + ')';
export function Target({
  label,
  angle,
  active,
  children,
  choose,
  note,
  chart,
  tier,
}: {
  label: string;
  angle: number;
  active: boolean;
  children: ReactNode;
  choose?: (trigger: SVGGElement) => void;
  note?: Aroma;
  chart: { onPreview?: (a: Aroma, el: SVGGElement) => void; onLeave?: () => void };
  tier: 'family' | 'group' | 'note';
}) {
  const key = (e: KeyboardEvent<SVGGElement>) => {
    if (choose && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      choose(e.currentTarget);
    }
  };
  const click = (e: MouseEvent<SVGGElement>) => choose?.(e.currentTarget);
  const preview =
    note && chart.onPreview
      ? (e: React.SyntheticEvent<SVGGElement>) => chart.onPreview?.(note, e.currentTarget)
      : undefined;
  return (
    <g
      transform={rotate(angle)}
      data-tier={tier}
      data-category={!note ? true : undefined}
      data-id={note?.id}
      data-ring={note ? 'outer' : undefined}
      data-selected={note ? active : undefined}
      className={s.target}
      aria-label={label}
      role={choose ? 'button' : 'img'}
      aria-pressed={choose ? active : undefined}
      tabIndex={choose ? 0 : undefined}
      onClick={choose ? click : undefined}
      onKeyDown={choose ? key : undefined}
      onMouseEnter={preview}
      onFocus={preview}
      onBlur={chart.onLeave}
      onMouseLeave={chart.onLeave}
    >
      {children}
    </g>
  );
}
