import { Heading } from '../../../elements/content/Heading/Heading';
import type * as C from '../../../contracts';

import s from '../../../styles/components.module.css';

export function EmptyState({ title, children, actions }: C.MessageProps) {
  return (
    <section className={s.empty}>
      <Heading size="empty">{title}</Heading>
      {children}
      {actions}
    </section>
  );
}
