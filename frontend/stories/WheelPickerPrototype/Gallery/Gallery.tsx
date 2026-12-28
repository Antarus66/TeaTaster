import { useId, useRef, useState } from 'react';
import { Button, Dialog, Icon, IconButton } from '@/design-system';
import { SampleSheet } from '@/design-system/organisms/StyleGallery/SampleSheet';
import { Thumbnail } from '@/design-system/organisms/StyleGallery/Thumbnail';
import { artwork, premium, type PremiumStyle } from '@/design-system/profile/styles/catalog';
import { publicIdentity } from '@/shared/constants';
import { Art } from '@stories/WheelPickerPrototype/Art';
import { WheelPreview } from '@stories/WheelPickerPrototype/Gallery/WheelPreview';
import { choices, useLabels, type Choice } from '@stories/WheelPickerPrototype/catalog';
import s from '@/design-system/organisms/StyleGallery/StyleGallery.module.css';
import layout from '@stories/WheelPickerPrototype/Gallery/Gallery.module.css';

// The production StyleGallery fixes its two free styles. Explore the same gallery with wheel data.
export function Gallery({ choice, choose }: { choice: Choice; choose: (key: Choice) => void }) {
  const { t, labels, names } = useLabels();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [sample, select] = useState<PremiumStyle>();
  const origin = useRef<PremiumStyle>(undefined);
  const launch = () => setOpen(true);
  const dismiss = () => setOpen(false);
  const reset = () => select(undefined);
  const name = (key: PremiumStyle) => t('styleGallery.' + artwork[key]);
  const tower = (key: PremiumStyle) => t('styleGallery.' + key);
  function back() {
    reset();
    requestAnimationFrame(() => document.getElementById(id + '-' + origin.current)?.focus());
  }
  function free(key: Choice) {
    const active = key === choice;
    function apply() {
      choose(key);
      dismiss();
    }
    return (
      <Button
        key={key}
        onClick={apply}
        data-choose={key}
        aria-pressed={active}
        className={s.tile + ' ' + layout.card}
      >
        <span className={s.art + ' ' + layout.wheel} aria-hidden="true" inert>
          <Art choice={key} small />
        </span>
        <WheelPreview wheel={key} />
        <span className={s.caption + ' ' + layout.caption}>
          <span className={s.name}>{names[key]}</span>
          <span>{labels[key]}</span>
        </span>
        <span className={s.status + ' ' + layout.status}>
          {t('styleGallery.included')}
          {active && ' · ✓ ' + t('styleGallery.active')}
        </span>
      </Button>
    );
  }
  function preview(key: PremiumStyle) {
    function inspect() {
      origin.current = key;
      select(key);
      document.getElementById(id)?.focus();
    }
    return (
      <Button
        id={id + '-' + key}
        key={key}
        onClick={inspect}
        data-style={key}
        className={s.tile + ' ' + layout.card}
      >
        <span className={layout.phone}>
          <Thumbnail style={key} view="tower" />
        </span>
        <WheelPreview wheel={key} />
        <span className={s.caption}>
          <span className={s.name}>{name(key)}</span>
          <span>{tower(key)} · 3D</span>
        </span>
        <span className={s.status}>
          <Icon glyph="Lock" />
          {t('styleGallery.preview')}
        </span>
      </Button>
    );
  }
  return (
    <div className={s.switcher}>
      <Button
        className={s.trigger}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={labels.wheel + ' ' + names[choice]}
        onClick={launch}
        data-trigger="gallery"
        data-open="picker"
      >
        <Icon glyph="Leaf" />
        <span>{labels.wheel + ' '}</span>
        <strong>{names[choice]}</strong>
        <span aria-hidden="true">⌄</span>
      </Button>
      <Dialog
        open={open}
        onClose={dismiss}
        aria-labelledby={id}
        maxWidth={false}
        slotProps={{
          paper: { className: s.paper + ' ' + (sample ? s.detail : s.gallery) },
          transition: { onExited: reset },
        }}
      >
        <header className={s.top}>
          <div>
            {sample ? (
              <Button variant="quiet" className={s.back} onClick={back} data-back>
                ← {labels.back}
              </Button>
            ) : (
              <span className={s.eyebrow}>{publicIdentity.displayName}</span>
            )}
            <h2 tabIndex={-1} id={id}>
              {sample ? name(sample) + ' · ' + tower(sample) : labels.choose}
            </h2>
          </div>
          <IconButton autoFocus glyph="X" aria-label={t('ui.close')} onClick={dismiss} />
        </header>
        {sample ? (
          <SampleSheet style={sample} select={select} />
        ) : (
          <div className={s.content}>
            <p>
              {labels.intro} {labels.switchHint}
            </p>
            <div className={s.free + ' ' + layout.free}>{choices.map(free)}</div>
            <div className={s.rule}>
              <h3>{labels.premium}</h3>
            </div>
            <p className={layout.stills}>{t('styleGallery.note')}</p>
            <p className={layout.sample}>{t('styleGallery.sample')}</p>
            <div className={s.paid + ' ' + layout.paid}>{premium.map(preview)}</div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
