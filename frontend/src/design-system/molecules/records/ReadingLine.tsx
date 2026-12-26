import { Text } from '@/design-system/elements/content/Text';
import type { Measurement } from '@/design-system/contracts';

import s from '@/design-system/styles/reviewControls.module.css';

export function ReadingLine({ fields }: { fields: Measurement[] }) {
  if (!fields.length) return null;

  const readings = fields.map((f, index) => (
    <span key={f.key}>
      {index > 0 && ' · '}
      <span className={s.hidden}>{f.label} </span>
      {f.value} {f.unit}
    </span>
  ));

  return (
    <Text tone="muted" className={s.readings}>
      {readings}
    </Text>
  );
}
