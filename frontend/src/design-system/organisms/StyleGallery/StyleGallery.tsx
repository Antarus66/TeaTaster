import { publicIdentity } from '@/shared/constants';
import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Dialog, Icon, IconButton } from '@/design-system';
import {
  artwork,
  included,
  premium,
  isPremium,
  permitted,
  type PremiumStyle,
  type TastingStyle,
} from '@/design-system/profile/styles/catalog';
import { Thumbnail } from '@/design-system/organisms/StyleGallery/Thumbnail';
import { SampleSheet } from '@/design-system/organisms/StyleGallery/SampleSheet';
import s from '@/design-system/organisms/StyleGallery/StyleGallery.module.css';

type Props = { style: TastingStyle; granted: boolean; change: (style: TastingStyle) => void };

export function StyleGallery({ style, granted, change }: Props) {
  const { t } = useTranslation();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [sample, select] = useState<PremiumStyle>();
  const origin = useRef<PremiumStyle>(undefined);
  const name = (key: TastingStyle) => t('styleGallery.' + artwork[key]);
  const tower = (key: TastingStyle) =>
    t('styleGallery.' + (key === 'classic' ? 'contours' : key === 'lotus' ? 'blooms' : key));
  const launch = () => setOpen(true);
  const dismiss = () => setOpen(false);
  const reset = () => select(undefined);
  function back() {
    reset();
    requestAnimationFrame(() => document.getElementById(id + '-' + origin.current)?.focus());
  }
  function pick(key: TastingStyle) {
    if (!permitted(key, granted)) {
      if (isPremium(key)) {
        origin.current = key;
        select(key);
        document.getElementById(id)?.focus();
      }

      return;
    }

    change(key);
    dismiss();
  }
  function card(key: TastingStyle) {
    const extra = isPremium(key);
    const preview = !permitted(key, granted);
    const active = key === style;
    const choose = () => pick(key);
    const stamp = active
      ? '✓ ' + t('styleGallery.active')
      : preview
        ? t('styleGallery.preview')
        : !extra && !granted
          ? t('styleGallery.included')
          : '';
    return (
      <Button
        id={id + '-' + key}
        key={key}
        onClick={choose}
        data-style={key}
        aria-pressed={preview ? undefined : active}
        className={s.tile}
      >
        <Thumbnail style={key} view={extra ? 'tower' : 'wheel'} />
        <span className={s.caption}>
          <span className={s.name}>{name(key)}</span>
          <span>{tower(key)} · 3D</span>
        </span>
        {stamp && (
          <span className={s.status}>
            {preview && <Icon glyph="Lock" />}
            {stamp}
          </span>
        )}
      </Button>
    );
  }
  const title = sample ? name(sample) + ' · ' + tower(sample) : t('styleGallery.heading');
  const label = t('styleGallery.styles');
  return (
    <div className={s.switcher}>
      <Button
        className={s.trigger}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={label + ' ' + name(style) + ' · ' + tower(style)}
        onClick={launch}
        data-trigger="gallery"
      >
        <Icon glyph="Leaf" />
        <span>{label + ' '}</span>
        <strong>{name(style)}</strong>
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
              <Button variant="quiet" className={s.back} onClick={back}>
                ← {t('styleGallery.others')}
              </Button>
            ) : (
              <span className={s.eyebrow}>{publicIdentity.displayName}</span>
            )}
            <h2 tabIndex={-1} id={id}>
              {title}
            </h2>
          </div>
          <IconButton autoFocus glyph="X" aria-label={t('ui.close')} onClick={dismiss} />
        </header>
        {sample ? (
          <SampleSheet style={sample} select={select} />
        ) : (
          <div className={s.content}>
            <p>{t('styleGallery.description')}</p>
            <div className={s.free}>{included.map(card)}</div>
            <div className={s.rule}>
              <h3>{t('styleGallery.premium')}</h3>
            </div>
            {!granted && <p>{t('styleGallery.note')}</p>}
            <div className={s.paid}>{premium.map(card)}</div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
