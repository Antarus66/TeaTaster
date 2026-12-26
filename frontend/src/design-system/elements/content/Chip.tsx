import { tokens } from '@/design-system/tokens';
import type * as C from '@/design-system/contracts';
import { classes } from '@/design-system/utils/classes';

import s from '@/design-system/styles/components.module.css';

// Preserve catalog paint. Pick the foreground using WCAG relative luminance.
function chipText(color?: string) {
  if (!color || !/^#[0-9a-f]{6}$/i.test(color)) return undefined;

  const luminance = (hex: string) =>
    [1, 3, 5].reduce((sum, i, index) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;

      return (
        sum +
        [0.2126, 0.7152, 0.0722][index] * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
      );
    }, 0);
  const background = luminance(color) + 0.05;

  if (background / (luminance(tokens.color.chipInk) + 0.05) >= 4.5) return undefined;

  return 1.05 / background >= 4.5 ? tokens.color.inverse : tokens.color.highContrast;
}

export function Chip({ color, variant = 'review', className, style, ...props }: C.ChipProps) {
  return (
    <span
      className={classes(s.chip, s[variant], className)}
      style={{ backgroundColor: color, color: chipText(color), ...style }}
      {...props}
    />
  );
}
