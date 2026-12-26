import { Icon } from '@/design-system/elements/content/Icon';

import s from '@/design-system/styles/reviewControls.module.css';

export function NavigationItem({ icon, label }: { icon: 'History' | 'Leaf'; label: string }) {
  return (
    <span className={s.nav}>
      <Icon glyph={icon} />
      {label}
    </span>
  );
}
