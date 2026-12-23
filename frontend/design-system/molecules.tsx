import React, { useId, useState, type ComponentPropsWithRef as Props } from 'react';
import { Button, Checkbox, Icon, IconButton, Chip, Input, Star, Heading, classes } from './atoms';
import type * as C from './contracts';
import s from './components.module.css';
import scroll from './Scroll.module.css';

export function FormField({ action, label, error, children, className }: C.FormFieldProps) {
  const uid = useId(),
    id = children.props.id ?? uid,
    errorId = uid + '-error';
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
function RemovableChip({
  variant,
  label,
  removeLabel,
  onRemove,
  color,
  className,
}: {
  variant: 'live' | 'filter';
  label: string;
  removeLabel: string;
  onRemove: () => void;
  color?: string;
  className?: string;
}) {
  return (
    <Button
      variant="icon"
      className={s.remove}
      aria-label={removeLabel}
      title={removeLabel}
      onClick={onRemove}
    >
      <Chip className={className} color={color} variant={variant}>
        <span>{label}</span>
        <Icon glyph="X" />
      </Chip>
    </Button>
  );
}
export function FlavorChip(p: C.FlavorChipProps) {
  const strength = p.intensity;
  const label = p.label + (strength ? ' · ' + strength.label : '');
  const chip =
    p.variant === 'live' ? (
      <RemovableChip
        {...p}
        removeLabel={strength ? p.removeLabel + ' · ' + strength.label : p.removeLabel}
        onRemove={() => p.onRemove(p.id, p.infusion)}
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
export function FilterChip({
  criterion,
  value,
  removeLabel,
  onRemove,
  className,
}: C.FilterChipProps) {
  return (
    <RemovableChip
      variant="filter"
      className={className}
      label={criterion + ' · ' + value}
      removeLabel={removeLabel}
      onRemove={() => onRemove(criterion)}
    />
  );
}
export function ChipList({
  className,
  inline,
  onPointerDownCapture,
  onClickCapture,
  ...props
}: Props<'div'> & { inline?: boolean }) {
  const digit = React.useRef(false);
  const names = classes(s.row, s.chips, className);
  if (inline) return <span className={names} {...props} />;
  return (
    <div
      {...props}
      className={names}
      onPointerDownCapture={(e) => {
        // A touch on the marker can be retargeted to the nearest button.
        digit.current = !!document
          .elementFromPoint?.(e.clientX, e.clientY)
          ?.closest('[data-intensity]');
        onPointerDownCapture?.(e);
      }}
      onClickCapture={(e) => {
        if (digit.current && e.detail) e.stopPropagation();
        digit.current = false;
        onClickCapture?.(e);
      }}
    />
  );
}
export function Rating({ spaced, density, label, value, onChange, className, unratedLabel }: C.RatingProps) {
  const name = label + ' ' + (value ? value + '/5' : (unratedLabel ?? '—'));
  return (
    <span
      className={classes(s.rating, spaced && s.spaced, density && s.compact, className)}
      role={onChange ? 'group' : 'img'}
      aria-label={name}
    >
      {[1, 2, 3, 4, 5].map((n) =>
        onChange ? (
          <IconButton
            key={n}
            aria-label={label + ' ' + n}
            aria-pressed={n === value}
            onClick={() => onChange(n === value ? null : n)}
          >
            <Star filled={n <= (value ?? 0)} />
          </IconButton>
        ) : (
          <Star key={n} filled={n <= (value ?? 0)} />
        ),
      )}
      {onChange && (
        <span className={s.sr} aria-live="polite">
          {name}
        </span>
      )}
    </span>
  );
}
export function NumberStepper({
  value,
  label,
  previousLabel,
  nextLabel,
  onChange,
}: C.NumberStepperProps) {
  const [raw, set] = useState<string>();
  function commit() {
    const n = Number(raw);
    if (Number.isInteger(n) && n >= 1 && n <= 20 && n !== value) onChange(n);
    set(undefined);
  }
  return (
    <span className={s.stepper}>
      <IconButton
        aria-label={previousLabel}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        −
      </IconButton>
      <Input
        type="number"
        aria-label={label}
        min={1}
        max={20}
        step={1}
        value={raw ?? value}
        onChange={(e) => set(e.target.value)}
        onBlur={commit}
        onFocus={(e) => e.target.select()}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            e.currentTarget.blur();
          }
        }}
      />
      <IconButton aria-label={nextLabel} disabled={value >= 20} onClick={() => onChange(value + 1)}>
        +
      </IconButton>
    </span>
  );
}
export function CheckboxCell(props: C.CheckboxProps) {
  return (
    <label className={s.checkboxCell}>
      <Checkbox {...props} />
    </label>
  );
}
export function InfusionRanges({
  start,
  onChange,
  occupied,
  label,
  occupiedLabel,
}: C.InfusionRangesProps) {
  const description = useId();
  return (
    <div role="group" aria-label={label} className={s.ranges}>
      <span hidden id={description}>
        {occupiedLabel}
      </span>
      {[0, 5, 10, 15].map((offset, index) => (
        <Button
          variant="icon"
          key={offset}
          aria-pressed={offset === start}
          aria-describedby={occupied[index] ? description : undefined}
          onClick={() => onChange(offset)}
        >
          {offset + 1}–{offset + 5}
        </Button>
      ))}
    </div>
  );
}
export function InfusionSelector({ numbers, label, current, onChange }: C.InfusionSelectorProps) {
  return (
    <div role="group" aria-label={label} className={s.row}>
      {numbers.map((n) => (
        <Button key={n} aria-pressed={n === current} onClick={() => onChange(n)}>
          {n}
        </Button>
      ))}
    </div>
  );
}
export function InfusionGroup({
  variant,
  heading,
  current,
  children,
  className,
}: C.InfusionGroupProps) {
  return (
    <section
      className={classes(s.group, variant === 'ruled' && scroll.ruled, className)}
      aria-current={current}
    >
      {variant === 'ruled' && typeof heading === 'string' ? <div>{heading}</div> : heading}
      {children}
    </section>
  );
}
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
export function EmptyState({ title, children, actions }: C.MessageProps) {
  return (
    <section className={s.empty}>
      <Heading size="empty">{title}</Heading>
      {children}
      {actions}
    </section>
  );
}
export function Alert({ className, ...props }: Props<'div'>) {
  return <div role="alert" className={classes(s.error, className)} {...props} />;
}
