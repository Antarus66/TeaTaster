import { IconButton } from '@/design-system/elements/actions/IconButton';
import { Star } from '@/design-system/elements/content/Star';
import { classes } from '@/design-system/utils/classes';
import type * as C from '@/design-system/contracts';

import s from '@/design-system/styles/components.module.css';

export function Rating({
  spaced,
  density,
  label,
  value,
  onChange,
  className,
  unratedLabel,
}: C.RatingProps) {
  const name = value ? label + ' ' + value + '/5' : (unratedLabel ?? label + ' —');

  const stars = [1, 2, 3, 4, 5].map((n) => {
    const toggleRating = () => onChange?.(n === value ? null : n);

    return onChange ? (
      <IconButton
        key={n}
        aria-label={label + ' ' + n}
        aria-pressed={n === value}
        onClick={toggleRating}
      >
        <Star filled={n <= (value ?? 0)} />
      </IconButton>
    ) : (
      <Star key={n} filled={n <= (value ?? 0)} />
    );
  });

  return (
    <span
      className={classes(s.rating, spaced && s.spaced, density && s.compact, className)}
      role={onChange ? 'group' : 'img'}
      aria-label={name}
    >
      {stars}
      {onChange && (
        <span className={s.sr} aria-live="polite">
          {name}
        </span>
      )}
    </span>
  );
}
