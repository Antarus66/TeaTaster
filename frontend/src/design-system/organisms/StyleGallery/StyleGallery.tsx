import { useId, useRef, useState } from 'react';
import { Button, Dialog, Icon, IconButton } from '@/design-system';
import { SampleSheet } from '@/design-system/organisms/StyleGallery/SampleSheet';
import { Thumbnail } from '@/design-system/organisms/StyleGallery/Thumbnail';
import {
  artwork,
  premiumName,
  premium,
  previewDrawing,
  isPublishedWheel,
  wheelName,
  type PublishedWheel,
  type PremiumStyle,
} from '@/design-system/profile/styles/catalog';
import { locale } from '@/shared/i18n/format';
import { publicIdentity } from '@/shared/constants';
import { familyDrawing, isPremiumEdition } from '@/shared/models/wheel';
import { useTranslation } from 'react-i18next';
import type { WheelEdition } from '@/shared/types/wheel';
import type { WheelPicker } from '@/design-system/profile/workspace';
import { WheelPreview } from '@/design-system/organisms/StyleGallery/WheelPreview/WheelPreview';
import s from '@/design-system/organisms/StyleGallery/StyleGallery.module.css';
import layout from '@/design-system/organisms/StyleGallery/WheelPreview/WheelPreview.module.css';

type Props = {
  edition?: WheelEdition;
  picker: WheelPicker;
  liveStyle?: { current?: PremiumStyle; choose: (style?: PremiumStyle) => void };
};

export function StyleGallery({ edition, picker, liveStyle }: Props) {
  const { t, i18n } = useTranslation();
  const current = liveStyle?.current
    ? t('styleGallery.' + liveStyle.current)
    : wheelName(edition, t);
  const triggerLabel = `${t('styleGallery.styles')}: ${current}`;
  const options = picker.options.filter(isPublishedWheel);
  const included = options.filter((option) => !isPremiumEdition(option.key));
  const paid = options.filter((option) => isPremiumEdition(option.key));
  const id = useId();
  const [open, setOpen] = useState(false);
  const previews = picker.previews ?? premium;
  const [selected, select] = useState<PremiumStyle>();
  const sample = selected && previews.includes(selected) ? selected : undefined;
  const [loading, setLoading] = useState(false);
  const [inspectId, inspectEdition] = useState<number>();
  const detail = paid.find((option) => option.id === inspectId);
  const origin = useRef<string>(undefined);
  async function launch() {
    if (loading) return;

    if (picker.refresh) {
      setLoading(true);
      try {
        if (!(await picker.refresh())) return;
      } finally {
        setLoading(false);
      }
    }

    setOpen(true);
  }
  const dismiss = () => setOpen(false);
  const reset = () => {
    select(undefined);
    inspectEdition(undefined);
  };
  const name = (key: PremiumStyle) => t('styleGallery.' + artwork[key]);
  const tower = (key: PremiumStyle) => t('styleGallery.' + key);
  function back() {
    reset();
    requestAnimationFrame(() => document.getElementById(id + '-' + origin.current)?.focus());
  }
  function tile(option: PublishedWheel) {
    const paidWheel = isPremiumEdition(option.key);
    const locked = paidWheel && !liveStyle;
    const key = previewDrawing[option.style];
    const face = familyDrawing(option);
    const active =
      !liveStyle?.current &&
      option.key === (edition?.key ?? 'room') &&
      (!edition ||
        (option.style === edition.style && option.artwork_version === edition.artwork_version));
    const title = wheelName(option, t);
    const hint = face ? 'flowingHint' : key + 'Hint';
    const description = option.key === key ? t('styleGallery.' + hint) : undefined;
    function apply() {
      if (locked) {
        origin.current = option.key;
        inspectEdition(option.id);
        document.getElementById(id)?.focus();
        return;
      }

      liveStyle?.choose();
      picker.choose(option);
      dismiss();
    }
    return (
      <Button
        key={option.id}
        onClick={apply}
        id={id + '-' + option.key}
        data-choose={locked ? undefined : option.key}
        data-style={option.style}
        aria-pressed={locked ? undefined : active}
        className={s.tile + ' ' + layout.card}
      >
        <span className={s.art + ' ' + layout.wheel} aria-hidden="true" inert>
          <WheelPreview wheel={key} face={face} open={open} phone />
        </span>
        <WheelPreview wheel={key} face={face} open={open} />
        <span className={s.caption + ' ' + layout.caption}>
          <span className={s.name}>{title}</span>
          <span>{description}</span>
        </span>
        <span className={s.status + ' ' + layout.status}>
          {locked && <Icon glyph="Lock" />}
          {t(
            locked
              ? 'styleGallery.preview'
              : paidWheel
                ? 'styleGallery.premium'
                : 'styleGallery.included',
          )}
          {active && ' · ✓ ' + t('styleGallery.active')}
        </span>
      </Button>
    );
  }
  function preview(key: PremiumStyle) {
    const active = liveStyle?.current === key;
    function inspect() {
      if (liveStyle) {
        liveStyle.choose(key);
        dismiss();
        return;
      }

      origin.current = key;
      select(key);
      document.getElementById(id)?.focus();
    }
    return (
      <Button
        id={id + '-' + key}
        key={key}
        onClick={inspect}
        aria-pressed={liveStyle ? active : undefined}
        data-style={key}
        className={s.tile + ' ' + layout.card}
      >
        <span className={layout.phone}>
          <Thumbnail style={key} view={key === 'ripple' ? 'wheel' : 'tower'} />
        </span>
        <WheelPreview wheel={key} open={open} />
        <span className={s.caption}>
          <span className={s.name}>{name(key)}</span>
          {key !== 'ripple' && <span>{tower(key)} · 3D</span>}
        </span>
        {liveStyle ? (
          active && <span className={s.status}>✓ {t('styleGallery.active')}</span>
        ) : (
          <span className={s.status}>
            <Icon glyph="Lock" />
            {t('styleGallery.preview')}
          </span>
        )}
      </Button>
    );
  }

  if (!options.length) return null;

  const freeCards = included.map(tile);
  const premiumCards = new Map(paid.map((option) => [option.key, tile(option)]));

  for (const key of previews) premiumCards.set(key, preview(key));

  const order = picker.premiumOrder ?? Array.from(premiumCards.keys());
  const cards = order.map((key) => premiumCards.get(key));
  const temporary =
    liveStyle && previews.length > 0
      ? new Intl.ListFormat(locale(i18n.language), { type: 'disjunction' }).format(
          previews.map(name),
        )
      : undefined;

  return (
    <div className={s.switcher}>
      <Button
        className={s.trigger}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={triggerLabel}
        title={triggerLabel}
        aria-busy={loading}
        onClick={launch}
        data-trigger="gallery"
        data-open="picker"
      >
        <Icon glyph="Leaf" />
        <span className={s.triggerLabel}>{triggerLabel}</span>
        <span className={s.chevron} aria-hidden="true">
          ⌄
        </span>
      </Button>
      <Dialog
        open={open}
        onClose={dismiss}
        aria-labelledby={id}
        maxWidth={false}
        slotProps={{
          paper: { className: s.paper + ' ' + (sample || detail ? s.detail : s.gallery) },
          transition: { onExited: reset },
        }}
      >
        <header className={s.top}>
          <div>
            {sample || detail ? (
              <Button variant="quiet" className={s.back} onClick={back} data-back>
                ← {t('styleGallery.others')}
              </Button>
            ) : (
              <span className={s.eyebrow}>{publicIdentity.displayName}</span>
            )}
            <h2 tabIndex={-1} id={id}>
              {detail
                ? wheelName(detail, t)
                : sample
                  ? premiumName(sample, t)
                  : t('styleGallery.heading')}
            </h2>
          </div>
          <IconButton autoFocus glyph="X" aria-label={t('ui.close')} onClick={dismiss} />
        </header>
        {detail ? (
          <div className={s.sheet} aria-hidden="true" inert>
            <WheelPreview
              wheel={previewDrawing[detail.style]}
              face={familyDrawing(detail)}
              open={false}
              phone
            />
          </div>
        ) : sample ? (
          <SampleSheet style={sample} allowed={previews} select={select} />
        ) : (
          <div className={s.content}>
            <p>{t('styleGallery.description')}</p>
            <div className={s.free + ' ' + layout.free}>{freeCards}</div>
            {(paid.length > 0 || previews.length > 0) && (
              <>
                <div className={s.rule}>
                  <h3>{t('styleGallery.premium')}</h3>
                </div>
                {temporary && (
                  <p>
                    {t('styleGallery.liveOnly', {
                      styles: temporary,
                      wheel: wheelName(edition, t),
                    })}
                  </p>
                )}
                <div className={s.paid + ' ' + layout.paid}>{cards}</div>
              </>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
}
