import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Dialog, IconButton, TabPanel, Tabs } from '@/design-system';
import { premiumName } from '@/design-system/profile/styles/catalog';
import type { View } from '@/shared/types/profile';
import { Scene, PreviewBoundary } from '@stories/wheelCatalog/Scene';
import gallery from '@/design-system/organisms/StyleGallery/StyleGallery.module.css';
import s from '@stories/PremiumPreviewPrototype/PremiumPreviewPrototype.module.css';

const wheels = ['brush', 'ripple', 'folds', 'lotus'] as const;
type Wheel = (typeof wheels)[number];

function Preview() {
  const { t } = useTranslation();
  const id = useId();
  const [open, setOpen] = useState(true);
  const [wheel, choose] = useState<Wheel | undefined>('brush');
  const [view, setView] = useState<View>('wheel');
  const name = (key: Wheel) => (key === 'lotus' ? t('styleGallery.lotus') : premiumName(key, t));
  function show(key?: Wheel) {
    choose(key);
    setView('wheel');
    setOpen(true);
  }
  const back = () => show();
  function choice(key: Wheel) {
    const preview = () => show(key);
    return (
      <Button key={key} onClick={preview}>
        {name(key)}
      </Button>
    );
  }
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={back}>{t('styleGallery.heading')}</Button>
      <Dialog
        open={open}
        onClose={close}
        maxWidth={false}
        aria-labelledby={id}
        slotProps={{ paper: { className: gallery.paper + ' ' + s.paper } }}
      >
        <header className={s.head}>
          {wheel && (
            <Button variant="quiet" onClick={back}>
              ← {t('styleGallery.others')}
            </Button>
          )}
          <h2 id={id}>{wheel ? name(wheel) : t('styleGallery.heading')}</h2>
          <IconButton glyph="X" aria-label={t('ui.close')} onClick={close} />
        </header>
        {wheel ? (
          <div className={s.content}>
            <div className={s.tools}>
              <Tabs<View>
                id={id + '-view'}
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
              <p>{t('styleGallery.dianHongSample')}</p>
            </div>
            <TabPanel id={id + '-view'} value={view} className={s.art}>
              <PreviewBoundary key={wheel + view}>
                <Scene style={wheel} view={view} />
              </PreviewBoundary>
            </TabPanel>
          </div>
        ) : (
          <div className={s.choices}>{wheels.map(choice)} </div>
        )}
      </Dialog>
    </>
  );
}

const meta = {
  title: 'Pages/Prototypes/Premium preview',
  component: Preview,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Preview>;
export default meta;
type Story = StoryObj<typeof meta>;
export const A: Story = { name: 'A · Top tabs' };
