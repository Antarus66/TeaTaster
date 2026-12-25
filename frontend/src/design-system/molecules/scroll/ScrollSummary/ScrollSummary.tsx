import type { ComponentPropsWithRef as Props } from 'react';

import { classes } from '../../../utils/classes';
import { Button } from '../../../elements/actions/Button/Button';

import scroll from '../../../styles/scroll.module.css';

export function ScrollSummary({ className, ...props }: Props<typeof Button>) {
  return <Button className={classes(scroll.summary, className)} {...props} />;
}
