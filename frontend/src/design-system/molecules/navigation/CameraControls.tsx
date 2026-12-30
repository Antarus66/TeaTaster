import { Minus, Move, Plus, RotateCcw } from 'lucide-react';

import { Checkbox } from '@/design-system/elements/fields/Checkbox';
import { IconButton } from '@/design-system/elements/actions/IconButton';

import s from '@/design-system/styles/profileControls.module.css';

type Toggle = { checked: boolean; onChange: (checked: boolean) => void };

type CameraProps = {
  labels: {
    camera: string;
    zoomIn: string;
    zoomOut: string;
    reset: string;
    rotate: string;
    mesh: string;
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
  plan?: boolean;
  mesh?: Toggle;
  names?: Toggle;
  infusions?: Toggle;
};

function ZoomControls({
  labels,
  disabled,
  zoomInDisabled,
  zoomOutDisabled,
  onZoomIn,
  onZoomOut,
  onReset,
}: CameraProps) {
  return (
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
  );
}

export function CameraControls(props: CameraProps) {
  const { labels, disabled, names, infusions, mesh, summary, plan } = props;

  const hasToggles = names || infusions || mesh;

  function toggle(label: string, control: Toggle) {
    const toggleControl = (event: React.ChangeEvent<HTMLInputElement>) => {
      if (!disabled) control.onChange(event.target.checked);
    };

    return (
      <label>
        <Checkbox disabled={disabled} checked={control.checked} onChange={toggleControl} />
        {label}
      </label>
    );
  }

  return (
    <div role="group" aria-label={labels.camera} className={s.camera} data-plan={plan}>
      <ZoomControls {...props} />
      {(plan || !hasToggles) && (
        <span className={s.summary} title={summary}>
          {summary}
        </span>
      )}
      {hasToggles && (
        <>
          {!plan && (
            <span className={s.rotate}>
              <Move aria-hidden="true" size={14} />
              {labels.rotate}
            </span>
          )}
          <div className={s.toggles}>
            {names && toggle(labels.names, names)}
            {infusions && toggle(labels.infusions, infusions)}
            {mesh && toggle(labels.mesh, mesh)}
          </div>
        </>
      )}
    </div>
  );
}
