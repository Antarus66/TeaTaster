import type * as C from '@/design-system/contracts';
import { classes } from '@/design-system/utils/classes';

import s from '@/design-system/styles/components.module.css';

export function Avatar({ alt, className, src, ...props }: C.AvatarProps) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={src} className={classes(s.avatar, className)} {...props} />
  ) : (
    <span className={classes(s.avatar, className)} role="img" aria-label={alt}>
      {alt.slice(0, 1)}
    </span>
  );
}
