import type * as C from '../../../contracts';
import s from '../../../styles/components.module.css';
import { Icon } from '../Icon/Icon';
export function Star({ filled }: C.StarProps) {
  return <Icon className={filled ? s.star : s.muted}>{filled ? '★' : '☆'}</Icon>;
}
