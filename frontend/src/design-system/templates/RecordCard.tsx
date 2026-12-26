import type { ComponentPropsWithRef as Props } from 'react';

import { classes } from '@/design-system/utils/classes';

import s from '@/design-system/styles/components.module.css';

export function RecordCard({ className, ...props }: Props<'article'>) {
  return <article className={classes(s.surface, s.record, className)} {...props} />;
}
