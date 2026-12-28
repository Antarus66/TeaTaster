import { useId, useRef, useState } from 'react';
import { Button, Dialog, Icon, IconButton } from '@/design-system';
import { SampleSheet } from '@/design-system/organisms/StyleGallery/SampleSheet';
import { Thumbnail } from '@/design-system/organisms/StyleGallery/Thumbnail';
import {
  artwork,
  premium,
  isFreeWheel,
  wheelName,
  type FreeWheel,
  type PremiumStyle,
} from '@/design-system/profile/styles/catalog';
import { publicIdentity } from '@/shared/constants';
import { useTranslation } from 'react-i18next';
import type { WheelEdition } from '@/shared/types/wheel';
import type { WheelPicker } from '@/design-system/profile/workspace';
import { WheelPreview } from '@/design-system/organisms/StyleGallery/WheelPreview/WheelPreview';
import s from '@/design-system/organisms/StyleGallery/StyleGallery.module.css';
import layout from '@/design-system/organisms/StyleGallery/WheelPreview/WheelPreview.module.css';

type Props = { edition?: WheelEdition; picker: WheelPicker };
const drawings = { minimalist: 'minimal', classic: 'room', lotus: 'lotus' } as const;

export function StyleGallery({ edition, picker }: Props) {
  const { t } = useTranslation();
  const current = wheelName(edition, t);
  const options = picker.options.filter(isFreeWheel);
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
  function free(option: FreeWheel) {
    const key = drawings[option.style];
    const active =
      option.key === (edition?.key ?? 'room') &&
      (!edition ||
        (option.style === edition.style && option.artwork_version === edition.artwork_version));
    const title = wheelName(option, t);
    const description = option.key === key ? t('styleGallery.' + key + 'Hint') : undefined;
    function apply() {
      picker.choose(option);
      dismiss();
    }
    return (
      <Button
        key={option.id}
        onClick={apply}
        data-choose={option.key}
        data-style={option.style}
        aria-label={[
          title,
          description,
          t('styleGallery.included'),
          active && t('styleGallery.active'),
        ]
          .filter(Boolean)
          .join(' · ')}
        aria-pressed={active}
        className={s.tile + ' ' + layout.card}
      >
        <span className={s.art + ' ' + layout.wheel} aria-hidden="true" inert>
          <WheelPreview wheel={key} open={open} phone />
        </span>
        <WheelPreview wheel={key} open={open} />
        <span className={s.caption + ' ' + layout.caption}>
          <span className={s.name}>{title}</span>
          <span>{description}</span>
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
        aria-label={[name(key), tower(key), '3D', t('styleGallery.preview')].join(' · ')}
        className={s.tile + ' ' + layout.card}
      >
        <span className={layout.phone}>
          <Thumbnail style={key} view="tower" />
        </span>
        <WheelPreview wheel={key} open={open} />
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

  if (!options.length) return null;

  return (
    <div className={s.switcher}>
      <Button
        className={s.trigger}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t('styleGallery.styles') + ' ' + current}
        onClick={launch}
        data-trigger="gallery"
        data-open="picker"
      >
        <Icon glyph="Leaf" />
        <span>{t('styleGallery.styles') + ' '}</span>
        <strong>{current}</strong>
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
                ← {t('styleGallery.others')}
              </Button>
            ) : (
              <span className={s.eyebrow}>{publicIdentity.displayName}</span>
            )}
            <h2 tabIndex={-1} id={id}>
              {sample ? name(sample) + ' · ' + tower(sample) : t('styleGallery.heading')}
            </h2>
          </div>
          <IconButton autoFocus glyph="X" aria-label={t('ui.close')} onClick={dismiss} />
        </header>
        {sample ? (
          <SampleSheet style={sample} select={select} />
        ) : (
          <div className={s.content}>
            <p>{t('styleGallery.description')}</p>
            <div className={s.free + ' ' + layout.free}>{options.map(free)}</div>
            <div className={s.rule}>
              <h3>{t('styleGallery.premium')}</h3>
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
