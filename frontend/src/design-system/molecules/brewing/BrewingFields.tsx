import { Input } from '@/design-system/elements/fields/Input';
import { classes } from '@/design-system/utils/classes';
import type * as C from '@/design-system/contracts';
import { FormField } from '@/design-system/molecules/forms/FormField';

import s from '@/design-system/styles/components.module.css';

export function BrewingFields({ inline, min, title, fields, onChange }: C.BrewingFieldsProps) {
  const inputs = fields.map((f) => {
    const changeValue = (e: React.ChangeEvent<HTMLInputElement>) => onChange(f.key, e.target.value);

    return (
      <FormField key={f.key} label={f.unit ? f.label + ', ' + f.unit : f.label}>
        <Input
          type="number"
          step="any"
          density={inline ? 'compact' : undefined}
          min={min}
          name={f.key}
          value={f.value}
          onChange={changeValue}
        />
      </FormField>
    );
  });

  return (
    <fieldset className={classes(s.fields, inline && s.inline)}>
      <legend>{title}</legend>
      {inputs}
    </fieldset>
  );
}
