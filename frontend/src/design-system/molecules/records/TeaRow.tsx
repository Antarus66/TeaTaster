import type { ReactNode } from 'react';

import { Text } from '@/design-system/elements/content/Text';
import { classes } from '@/design-system/utils/classes';

import s from '@/design-system/styles/reviewControls.module.css';

export function TeaRow({
  name,
  details,
  children,
}: {
  name: string;
  details: string;
  children?: ReactNode;
}) {
  return (
    <article className={classes(s.line, s.tea)}>
      <div>
        <strong>{name}</strong>
        <Text tone="muted">{details}</Text>
      </div>
      {children}
    </article>
  );
}
