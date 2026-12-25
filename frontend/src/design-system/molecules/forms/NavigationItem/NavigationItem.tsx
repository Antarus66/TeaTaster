import { Icon } from '../../../elements/content/Icon/Icon';

import s from '../../../styles/reviewControls.module.css';

export function NavigationItem({ icon, label }: { icon: 'History' | 'Leaf'; label: string }) {
  return (
    <span className={s.nav}>
      <Icon glyph={icon} />
      {label}
    </span>
  );
}
