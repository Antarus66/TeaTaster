import type * as C from '../../../contracts';
import { Icon } from '../Icon/Icon';

import s from '../../../styles/components.module.css';

export function Star({ filled }: C.StarProps) {
  return <Icon className={filled ? s.star : s.muted}>{filled ? '★' : '☆'}</Icon>;
}
