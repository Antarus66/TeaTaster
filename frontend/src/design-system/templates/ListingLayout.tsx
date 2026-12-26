import type { ComponentPropsWithRef as Props } from 'react';

import { classes } from '@/design-system/utils/classes';

import s from '@/design-system/styles/components.module.css';

export function ListingLayout({ className, ...props }: Props<'main'>) {
  return <main className={classes(s.listing, className)} {...props} />;
}
