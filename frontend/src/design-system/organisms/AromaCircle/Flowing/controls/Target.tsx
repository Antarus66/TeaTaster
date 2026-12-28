import type { KeyboardEvent, MouseEvent, ReactNode, SyntheticEvent } from 'react';

type TargetProps = {
  children: ReactNode;
  tier: 'family' | 'group' | 'note' | 'detail';
  label: string;
  id: string;
  active: boolean;
  angle?: number;
  tabStop?: boolean;
  activate?: (trigger: SVGGElement) => void;
  preview?: (event: SyntheticEvent<SVGGElement>) => void;
  leave?: () => void;
  color?: string;
};

export function Target({
  children,
  tier,
  label,
  id,
  active,
  angle = 0,
  tabStop = true,
  activate,
  preview,
  leave,
  color,
}: TargetProps) {
  function press(event: KeyboardEvent<SVGGElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      activate?.(event.currentTarget);
    }
  }

  function click(event: MouseEvent<SVGGElement>) {
    activate?.(event.currentTarget);
  }

  const note = tier === 'note';
  return (
    <g
      transform={`rotate(${angle})`}
      data-tier={tier}
      data-id={id}
      data-ring={note ? 'outer' : undefined}
      data-strength-id={tier === 'detail' ? id : undefined}
      data-selected={note ? active : undefined}
      data-color={color}
      data-category={tier === 'family' ? id : undefined}
      role={activate ? 'button' : 'img'}
      aria-label={label}
      aria-pressed={activate ? active : undefined}
      tabIndex={activate ? (tabStop ? 0 : -1) : undefined}
      onClick={activate ? click : undefined}
      onKeyDown={activate ? press : undefined}
      onMouseEnter={preview}
      onMouseLeave={leave}
      onFocus={preview}
      onBlur={leave}
    >
      {children}
    </g>
  );
}
