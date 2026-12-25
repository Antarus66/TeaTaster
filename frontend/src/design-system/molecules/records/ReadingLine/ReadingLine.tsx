import { Text } from '../../../elements/content/Text/Text';
import type { Measurement } from '../../../contracts';

import s from '../../../styles/reviewControls.module.css';

export function ReadingLine({ fields }: { fields: Measurement[] }) {
  if (!fields.length) return null;

  return (
    <Text tone="muted" className={s.readings}>
      {fields.map((f, index) => (
        <span key={f.key}>
          {index > 0 && ' · '}
          <span className={s.hidden}>{f.label} </span>
          {f.value} {f.unit}
        </span>
      ))}
    </Text>
  );
}
