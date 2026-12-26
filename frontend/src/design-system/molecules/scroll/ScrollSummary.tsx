import type { ComponentPropsWithRef as Props } from 'react';

import { classes } from '@/design-system/utils/classes';
import { Button } from '@/design-system/elements/actions/Button';

import scroll from '@/design-system/styles/scroll.module.css';

export function ScrollSummary({ className, ...props }: Props<typeof Button>) {
  return <Button className={classes(scroll.summary, className)} {...props} />;
}
