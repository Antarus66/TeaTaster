import { Chip } from '@/design-system/elements/content/Chip';
import type * as C from '@/design-system/contracts';
import { RemovableChip } from '@/design-system/molecules/selections/RemovableChip';

import s from '@/design-system/styles/components.module.css';

export function FlavorChip(p: C.FlavorChipProps) {
  const strength = p.intensity;
  const label = p.label + (strength ? ' · ' + strength.label : '');

  const removeFlavor = () => {
    if (p.variant === 'live') p.onRemove(p.id, p.infusion);
  };

  const chip =
    p.variant === 'live' ? (
      <RemovableChip
        {...p}
        removeLabel={strength ? p.removeLabel + ' · ' + strength.label : p.removeLabel}
        onRemove={removeFlavor}
      />
    ) : (
      <Chip className={p.className} color={p.color} variant={p.variant}>
        <span>{p.label}</span>
      </Chip>
    );

  if (!strength) return chip;

  return (
    <span className={s.rated} {...(p.variant === 'review' && { role: 'img', 'aria-label': label })}>
      {chip}
      <span className={s.strength} data-intensity={strength.value} aria-hidden title={label}>
        {strength.value}
      </span>
    </span>
  );
}
