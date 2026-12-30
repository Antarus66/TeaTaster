import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Heading, Icon, LegalFooter, PaperDialog } from '@/design-system';
import { SiteHeader } from '@/design-system/organisms/SiteHeader/SiteHeader';
import { flowingTree as tree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import { dianHong } from '@/design-system/profile/dianHong';
import { LangControls } from '@/features/shell';
import { useJourney, views } from '@/features/shell/components/GuestLanding/useJourney';
import g from '@/features/shell/components/GuestLanding/GuestLanding.module.css';
import { languageFor } from '@/shared/i18n/format';
import type { View } from '@/shared/types/profile';
import { Drawing } from '@stories/LandingProportionsPrototype/Drawing';
import { lineups, type Lineup } from '@stories/LandingProportionsPrototype/lineups';
import s from '@stories/LandingProportionsPrototype/landing.module.css';

const notes = tree
  .leaves()
  .filter((leaf) => ['dark-honey', 'malt', 'sample-6-4'].includes(leaf.id));
const shares = ['40', '46', '52'] as const;
type Props = { lineup: Lineup; centerShare: (typeof shares)[number]; initial: View };

function Landing({ lineup, centerShare, initial }: Props) {
  const { t, i18n } = useTranslation();
  const { track, panel, travel, index, jump } = useJourney(initial);
  const [selected, setSelected] = useState(() => notes.map((note) => note.id));
  const [dialog, open] = useState<'start' | 'signin'>();
  const start = () => open('start');
  const close = () => open(undefined);
  const view = views[index];
  const data = useMemo(() => {
    const omitted = new Set(
      notes.filter((note) => !selected.includes(note.id)).map((note) => note.id),
    );
    const groups = dianHong.groups.map((group) => ({
      ...group,
      picks: group.picks.filter((id) => !omitted.has(id)),
      fields: [],
    }));
    return { tree, tracking: true, groups };
  }, [selected]);
  const signin = () => open('signin');
  const advance = () => jump((index + 1) % views.length);
  const steps = views.map((stage, step) => {
    const visit = () => jump(step);
    return (
      <Button
        key={stage}
        variant="quiet"
        className={g.step}
        aria-current={index === step ? 'step' : undefined}
        onClick={visit}
      >
        <span>0{step + 1}</span> {t('guestLanding.steps' + step)}
      </Button>
    );
  });
  const noteButtons = notes.map((note) => {
    const toggle = () =>
      setSelected((ids) =>
        ids.includes(note.id) ? ids.filter((id) => id !== note.id) : [...ids, note.id],
      );
    return (
      <Button
        key={note.id}
        variant="quiet"
        className={g.note}
        aria-pressed={selected.includes(note.id)}
        onClick={toggle}
      >
        <Icon style={{ backgroundColor: note.getColor() }} />
        {note.label(i18n.language)}
      </Button>
    );
  });
  const drawings = lineups[lineup].wheels.map((wheel) => (
    <Drawing key={wheel} wheel={wheel} view={view} selected={selected} data={data} />
  ));
  return (
    <>
      <SiteHeader pathname="/" session="guest" ready start={start}>
        <LangControls />
        <Button onClick={signin}>{t('navbar.signin')}</Button>
      </SiteHeader>
      <div className={g.track} ref={track}>
        <div className={g.pinned + ' ' + s.panel} ref={panel} data-view={view}>
          <main className={g.page + ' ' + s.page}>
            <nav className={g.steps} aria-label={t('profile.view')}>
              {steps}
            </nav>
            <div className={g.intro + ' ' + s.intro}>
              <Heading level={1} size="display" className={g.title} aria-live="polite">
                {t('guestLanding.titles' + index)}
              </Heading>
              <p>
                {index === 2 ? t('styleGallery.dianHongSample') : t('guestLanding.prompts' + index)}
              </p>
              <div className={g.notes}>{noteButtons}</div>
            </div>
            <div className={s.gallery} data-share={centerShare}>
              {drawings}
            </div>
            <div className={g.actions}>
              <div>
                <Button variant="primary" className={g.start} onClick={start}>
                  {t('guestLanding.start')}
                </Button>
              </div>
              <span>{t('guestLanding.guest')}</span>
            </div>
            <div className={g.cue}>
              <Button variant="quiet" className={g.scroll} onClick={advance}>
                <Icon className={g.arrow}>{index === 2 ? '↑' : '↓'}</Icon>
                {t('guestLanding.cues' + index)}
              </Button>
            </div>
          </main>
        </div>
        <div ref={travel} className={g.travel} aria-hidden="true" />
      </div>
      <LegalFooter />
      <PaperDialog
        open={!!dialog}
        onClose={close}
        closeLabel={t('ui.close')}
        title={t(dialog === 'signin' ? 'navbar.signin' : 'guestLanding.start')}
      >
        <p>
          {dialog === 'signin'
            ? t('ui.signInHistory')
            : {
                en: 'A new tasting starts with Citrus.',
                ua: 'Нова дегустація починається з кола «Цитрус».',
                cs: 'Nová degustace začíná kolem Citrus.',
              }[languageFor(i18n.language).key]}
        </p>
      </PaperDialog>
    </>
  );
}

const meta = {
  title: 'Tea views/Landing proportions',
  component: Landing,
  parameters: { layout: 'fullscreen' },
  args: { lineup: 'a', centerShare: '46', initial: 'wheel' },
  argTypes: {
    lineup: { control: false },
    centerShare: { name: 'Center share (%)', options: shares, control: 'inline-radio' },
    initial: { options: views, control: 'select' },
  },
} satisfies Meta<typeof Landing>;
export default meta;
type Story = StoryObj<typeof meta>;

export const A: Story = { name: 'A · Citrus center', args: { lineup: 'a', centerShare: '40' } };
export const B: Story = { name: 'B · Shino center', args: { lineup: 'b', centerShare: '46' } };
export const C: Story = { name: 'C · Lotus center', args: { lineup: 'c', centerShare: '52' } };
