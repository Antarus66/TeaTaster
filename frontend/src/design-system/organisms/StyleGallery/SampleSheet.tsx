import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, TabPanel, Tabs } from '@/design-system';

import type { Sample } from '@/design-system/profile/styles/menu';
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
  sample,
  allowed,
  select,
}: {
  sample: Sample;
  allowed: readonly Sample[];
  select: (key: string) => void;
}) {
  const { t, i18n } = useTranslation();
  const id = useId();
  const [view, setView] = useState<View>('tower');
  const { style, title, teaWheel } = sample;
  const src = samplePath(i18n.language, style, view, teaWheel);
  const label = t('profile.' + (view === 'profile' ? 'plan' : view));
  const alt = [t('styleGallery.type'), title, label].join(' · ');
  const samples = allowed.map((item) => {
    const { key } = item;
    const choose = () => select(key);
    return (
      <Button
        key={key}
        className={s.mini}
        aria-pressed={key === sample.key}
        onClick={choose}
        data-sample={key}
      >
        <Thumbnail style={item.style} teaWheel={item.teaWheel} view="tower" />
        {item.caption}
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
