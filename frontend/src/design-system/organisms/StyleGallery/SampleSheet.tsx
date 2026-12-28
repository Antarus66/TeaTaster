import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, TabPanel, Tabs } from '@/design-system';

import { artwork, type PremiumStyle } from '@/design-system/profile/styles/catalog';
import type { View } from '@/shared/types/profile';
import s from '@/design-system/organisms/StyleGallery/StyleGallery.module.css';

import { samplePath, Thumbnail } from '@/design-system/organisms/StyleGallery/Thumbnail';

function Still({ src, alt }: { src: string; alt: string }) {
  const { t } = useTranslation();
  const [failed, fail] = useState(false);
  const unavailable = () => fail(true);

  if (failed) return <Alert>{t('styleGallery.unavailable')}</Alert>;

  return (
    <picture>
      <img className={s.art} src={src} alt={alt} draggable={false} onError={unavailable} />
    </picture>
  );
}

// The only content source is the offline Spring Mist asset set.
export function SampleSheet({
  style,
  allowed,
  select,
}: {
  style: PremiumStyle;
  allowed: readonly PremiumStyle[];
  select: (style: PremiumStyle) => void;
}) {
  const { t, i18n } = useTranslation();
  const id = useId();
  const [view, setView] = useState<View>('tower');
  const src = samplePath(i18n.language, style, view);
  const label = t('profile.' + (view === 'profile' ? 'plan' : view));
  const alt = [
    t('styleGallery.type'),
    t('styleGallery.' + artwork[style]),
    t('styleGallery.' + style),
    label,
  ].join(' · ');
  const samples = allowed.map((key) => {
    const choose = () => select(key);
    return (
      <Button
        key={key}
        className={s.mini}
        aria-pressed={key === style}
        onClick={choose}
        data-sample={key}
      >
        <Thumbnail style={key} view="tower" />
        {t('styleGallery.' + key)}
      </Button>
    );
  });
  return (
    <div className={s.sheet} data-print={style}>
      <p>{t('styleGallery.sample')}</p>
      <Tabs<View>
        id={id}
        placement="panel"
        label={t('profile.view')}
        value={view}
        onChange={setView}
        items={[
          { value: 'wheel', label: t('profile.wheel') },
          { value: 'profile', label: t('profile.plan') },
          { value: 'tower', label: t('profile.tower') },
        ]}
      />
      <TabPanel id={id} value={view} className={s.print}>
        <Still key={src} src={src} alt={alt} />
      </TabPanel>
      <div className={s.samples}>{samples}</div>
    </div>
  );
}
