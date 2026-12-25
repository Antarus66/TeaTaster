import React from 'react';

import type * as C from '../../../contracts';

import s from '../../../styles/components.module.css';

export function BrewingSummary({ fields, empty }: C.BrewingSummaryProps) {
  const values = fields.filter((f) => f.value !== '' && f.value != null);

  return values.length ? (
    <dl className={s.summary}>
      {values.map((f) => (
        <React.Fragment key={f.key}>
          <dt>{f.label}</dt>
          <dd>
            {f.value} {f.unit}
          </dd>
        </React.Fragment>
      ))}
    </dl>
  ) : (
    <span className={s.muted}>{empty}</span>
  );
}
