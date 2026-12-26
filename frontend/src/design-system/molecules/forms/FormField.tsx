import React, { useId } from 'react';

import { classes } from '@/design-system/utils/classes';
import type * as C from '@/design-system/contracts';

import s from '@/design-system/styles/components.module.css';

export function FormField({ action, label, error, children, className }: C.FormFieldProps) {
  const uid = useId();
  const id = children.props.id ?? uid;
  const errorId = uid + '-error';

  return (
    <div className={classes(s.formField, className)}>
      {action ? (
        <div className={s.labelRow}>
          <label htmlFor={id}>{label}</label>
          {action}
        </div>
      ) : (
        <label htmlFor={id}>{label}</label>
      )}
      {React.cloneElement(children, {
        id,
        ...(error
          ? {
              'aria-invalid': true,
              'aria-describedby': classes(children.props['aria-describedby'], errorId),
            }
          : {}),
      })}
      {error && (
        <span className={s.error} id={errorId} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
