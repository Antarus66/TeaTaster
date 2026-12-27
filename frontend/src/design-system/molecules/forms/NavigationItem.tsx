import { Icon } from '@/design-system/elements/content/Icon';

import s from '@/design-system/styles/reviewControls.module.css';

export type NavigationItemProps = { label: string } & (
  { icon: 'History' | 'Leaf' } | { memberName: string | null }
);

function initial(name: string | null, label: string) {
  const first = name
    ?.trim()
    .normalize()
    .match(/[\p{L}\p{N}]/u)?.[0];
  return (first ?? Array.from(label.trim())[0] ?? '?').toUpperCase();
}

export function NavigationItem(props: NavigationItemProps) {
  return (
    <span className={s.nav}>
      {'icon' in props ? (
        <Icon glyph={props.icon} />
      ) : (
        <span className={s.initial} aria-hidden="true">
          {initial(props.memberName, props.label)}
        </span>
      )}
      {props.label}
    </span>
  );
}
