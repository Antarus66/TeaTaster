import { Input } from '../../../elements/fields/Input/Input';
import { classes } from '../../../utils/classes';
import type * as C from '../../../contracts';
import { FormField } from '../../forms/FormField/FormField';

import s from '../../../styles/components.module.css';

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
