import { Input } from '@/design-system/elements/fields/Input';
import { classes } from '@/design-system/utils/classes';
import type * as C from '@/design-system/contracts';
import { FormField } from '@/design-system/molecules/forms/FormField';

import s from '@/design-system/styles/components.module.css';

export function BrewingFields({ inline, min, title, fields, onChange }: C.BrewingFieldsProps) {
  return (
    <fieldset className={classes(s.fields, inline && s.inline)}>
      <legend>{title}</legend>
      {fields.map((f) => (
        <FormField key={f.key} label={f.unit ? f.label + ', ' + f.unit : f.label}>
          <Input
            type="number"
            step="any"
            density={inline ? 'compact' : undefined}
            min={min}
            name={f.key}
            value={f.value}
            onChange={(e) => onChange(f.key, e.target.value)}
          />
        </FormField>
      ))}
    </fieldset>
  );
}
