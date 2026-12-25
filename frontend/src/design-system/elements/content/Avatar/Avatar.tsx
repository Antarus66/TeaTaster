import type * as C from '../../../contracts';
import { classes } from '../../../utils/classes';

import s from '../../../styles/components.module.css';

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
