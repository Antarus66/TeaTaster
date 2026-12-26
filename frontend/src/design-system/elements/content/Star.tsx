import type * as C from '@/design-system/contracts';
import { Icon } from '@/design-system/elements/content/Icon';

import s from '@/design-system/styles/components.module.css';

export function Star({ filled }: C.StarProps) {
  return <Icon className={filled ? s.star : s.muted}>{filled ? '★' : '☆'}</Icon>;
}
