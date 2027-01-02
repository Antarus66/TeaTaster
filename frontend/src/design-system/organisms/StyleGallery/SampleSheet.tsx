import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TabPanel, Tabs } from '@/design-system';
import { PreviewScene } from '@/design-system/organisms/StyleGallery/PreviewScene/PreviewScene';
import type { Sample } from '@/design-system/profile/styles/menu';
import type { View } from '@/shared/types/profile';
import s from '@/design-system/organisms/StyleGallery/StyleGallery.module.css';

export function SampleSheet({ sample }: { sample: Sample }) {
  const { t } = useTranslation();
  const id = useId();
  const [view, setView] = useState<View>('wheel');
  return (
    <div className={s.sheet} data-print={sample.style}>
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
        <PreviewScene key={sample.key + view} sample={sample} view={view} />
      </TabPanel>
    </div>
  );
}
