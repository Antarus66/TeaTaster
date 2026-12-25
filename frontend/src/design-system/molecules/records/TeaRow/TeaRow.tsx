import type { ReactNode } from 'react';

import { Text } from '../../../elements/content/Text/Text';
import { classes } from '../../../utils/classes';

import s from '../../../styles/reviewControls.module.css';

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
