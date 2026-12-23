import { Minus, Move, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import { Button, Checkbox, IconButton, Select, Text, classes } from './atoms';
import type { ButtonProps } from './contracts';
import s from './ProfileControls.module.css';

type SelectionAction = Omit<ButtonProps, 'children' | 'type' | 'variant' | 'aria-pressed'> & {
  label: string;
  active: boolean;
};

export function ProfileNumber({
  label,
  active,
  number,
  variant = 'column',
  highlighted,
  className,
  ...props
}: SelectionAction & {
  number: number;
  variant?: 'column' | 'level';
  highlighted?: boolean;
}) {
  return (
    <Button
      title={label}
      {...props}
      aria-label={label}
      aria-pressed={active}
      data-highlighted={highlighted}
      className={classes(s.action, s[variant], variant === 'column' && s.filled, className)}
    >
      <span>{number}</span>
    </Button>
  );
}

export function ProfileAroma({
  label,
  color,
  active,
  variant = 'row',
  muted,
  className,
  ...props
}: SelectionAction & {
  color: string;
  variant?: 'row' | 'cell';
  muted?: boolean;
}) {
  return (
    <Button
      title={label}
      {...props}
      aria-label={label}
      aria-pressed={active}
      className={classes(s.action, s[variant], variant === 'row' && s.filled, className)}
    >
      <span
        aria-hidden="true"
        className={s.dot}
        data-muted={muted}
        style={{ backgroundColor: color }}
      />
      {variant === 'row' && <span>{label}</span>}
    </Button>
  );
}

export function TraceSelect({
  label,
  value,
  options,
  onChange,
  disabled,
  summary,
}: {
  label: string;
  value: string;
  options: readonly { id: string; label: string }[];
  onChange: (id: string) => void;
  disabled?: boolean;
  summary: string;
}) {
  return (
    <div className={s.trace}>
      <Select
        aria-label={label}
        title={options.find((item) => item.id === value)?.label ?? label}
        value={value}
        disabled={disabled || !options.length}
        onChange={(event) => {
          if (!event.currentTarget.disabled) onChange(event.target.value);
        }}
      >
        <option value="">{label}</option>
        {options.map((item) => (
          <option key={item.id} value={item.id}>
            {item.label}
          </option>
        ))}
      </Select>
      <Text tone="caption" aria-live="polite">
        {summary}
      </Text>
    </div>
  );
}

export function AllControl({
  all,
  label,
  onAll,
  disabled,
}: {
  all: boolean;
  label: string;
  onAll: () => void;
  disabled?: boolean;
}) {
  return (
    <div className={s.selection}>
      <Button className={s.action} aria-pressed={all} disabled={disabled} onClick={onAll}>
        {label}
      </Button>
    </div>
  );
}

export function PlaybackControls({
  all,
  playing,
  labels,
  onAll,
  onToggle,
  disabled,
}: {
  all: boolean;
  playing: boolean;
  labels: { all: string; play: string; pause: string };
  onAll: () => void;
  onToggle: () => void;
  disabled?: boolean;
}) {
  const Glyph = playing ? Pause : Play;
  return (
    <div className={s.selection}>
      <Button className={s.action} aria-pressed={all} disabled={disabled} onClick={onAll}>
        {labels.all}
      </Button>
      <Button className={s.action} aria-pressed={playing} disabled={disabled} onClick={onToggle}>
        <Glyph size={13} aria-hidden="true" />
        {playing ? labels.pause : labels.play}
      </Button>
    </div>
  );
}

type Toggle = { checked: boolean; onChange: (checked: boolean) => void };
type CameraProps = {
  labels: {
    camera: string;
    zoomIn: string;
    zoomOut: string;
    reset: string;
    rotate: string;
    names: string;
    infusions: string;
  };
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  disabled?: boolean;
  zoomInDisabled?: boolean;
  zoomOutDisabled?: boolean;
  summary?: string;
  names?: Toggle;
  infusions?: Toggle;
};

export function CameraControls({
  labels,
  onZoomIn,
  onZoomOut,
  onReset,
  disabled,
  zoomInDisabled,
  zoomOutDisabled,
  summary,
  names,
  infusions,
}: CameraProps) {
  function toggle(label: string, control: Toggle) {
    return (
      <label>
        <Checkbox
          disabled={disabled}
          checked={control.checked}
          onChange={(event) => {
            if (!disabled) control.onChange(event.target.checked);
          }}
        />
        {label}
      </label>
    );
  }
  return (
    <div role="group" aria-label={labels.camera} className={s.camera}>
      <div className={s.zoom}>
        <IconButton
          aria-label={labels.zoomOut}
          title={labels.zoomOut}
          disabled={disabled || zoomOutDisabled}
          className={s.action}
          onClick={onZoomOut}
        >
          <Minus aria-hidden="true" size={16} />
        </IconButton>
        <IconButton
          aria-label={labels.zoomIn}
          title={labels.zoomIn}
          disabled={disabled || zoomInDisabled}
          className={s.action}
          onClick={onZoomIn}
        >
          <Plus aria-hidden="true" size={16} />
        </IconButton>
        <IconButton
          aria-label={labels.reset}
          title={labels.reset}
          disabled={disabled}
          className={s.action}
          onClick={onReset}
        >
          <RotateCcw aria-hidden="true" size={15} />
        </IconButton>
      </div>
      {names || infusions ? (
        <>
          <span className={s.rotate}>
            <Move aria-hidden="true" size={14} />
            {labels.rotate}
          </span>
          <div className={s.toggles}>
            {names && toggle(labels.names, names)}
            {infusions && toggle(labels.infusions, infusions)}
          </div>
        </>
      ) : (
        <span className={s.summary} title={summary}>
          {summary}
        </span>
      )}
    </div>
  );
}
