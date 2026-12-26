import { Heading } from '@/design-system/elements/content/Heading';
import type * as C from '@/design-system/contracts';

import s from '@/design-system/styles/components.module.css';

export function EmptyState({ title, children, actions }: C.MessageProps) {
  return (
    <section className={s.empty}>
      <Heading size="empty">{title}</Heading>
      {children}
      {actions}
    </section>
  );
}
