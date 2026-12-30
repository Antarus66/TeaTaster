import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Heading, Icon, LegalFooter } from '@/design-system';
import { SampleWheel, sampleNotes } from '@/design-system/organisms/SampleWheel/SampleWheel';
import { readCurrentWheel } from '@/features/shell/services/wheel';
import {
  useJourney,
  views,
  type GuestPose,
} from '@/features/shell/components/GuestLanding/useJourney';

import s from '@/features/shell/components/GuestLanding/GuestLanding.module.css';

const featuredWheels = ['citrus', 'shino', 'ripple'] as const;

function SampleNotes({ selected, toggle }: { selected: string[]; toggle: (id: string) => void }) {
  const { i18n } = useTranslation();
  const notes = sampleNotes.map((note) => {
    const change = () => toggle(note.id);
    return (
      <Button
        key={note.id}
        variant="quiet"
        className={s.note}
        onClick={change}
        aria-pressed={selected.includes(note.id)}
      >
        <Icon style={{ backgroundColor: note.getColor() }} />
        {note.label(i18n.language)}
      </Button>
    );
  });

  return <div className={s.notes}>{notes}</div>;
}

type Props = {
  initialPose?: GuestPose;
  ready: boolean;
  start: () => void;
  resume?: () => void;
};

export function GuestLanding({ initialPose = 'wheel', ready, start, resume }: Props) {
  const { t } = useTranslation();
  const { track, panel, travel, index, jump, time } = useJourney(initialPose);
  const [selected, setSelected] = useState(() => sampleNotes.map((note) => note.id));
  const [defaultEdition, setDefaultEdition] = useState<string>();
  useEffect(() => {
    let active = true;
    void readCurrentWheel()
      .then((wheel) => {
        if (active) setDefaultEdition(wheel.edition?.key);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const back = index === 2;
  const advance = () => jump(back ? 0 : index + 1);

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );
  }

  const steps = views.map((view, step) => {
    const visit = () => jump(step);
    return (
      <Button
        key={view}
        variant="quiet"
        className={s.step}
        onClick={visit}
        aria-current={index === step ? 'step' : undefined}
      >
        <span>0{step + 1}</span> {t('guestLanding.steps' + step)}
      </Button>
    );
  });

  const drawings = featuredWheels.map((wheel) => (
    <figure key={wheel} className={s.piece}>
      <SampleWheel wheel={wheel} selected={selected} time={time} />
      <figcaption>
        {t('styleGallery.' + wheel)}
        <small>
          {t(wheel === 'ripple' ? 'guestLanding.premium' : 'styleGallery.included')}
          {defaultEdition === wheel && ' · ' + t('guestLanding.default')}
        </small>
      </figcaption>
    </figure>
  ));

  return (
    <>
      <div ref={track} className={s.track} data-guest-journey>
        <div ref={panel} className={s.pinned} data-view={views[index]}>
          <main className={s.page}>
            <nav className={s.steps} aria-label={t('profile.view')}>
              {steps}
            </nav>
            <div className={s.intro}>
              <Heading level={1} size="display" className={s.title} aria-live="polite">
                {t('guestLanding.titles' + index)}
              </Heading>
              <p>
                {t(index === 2 ? 'styleGallery.dianHongSample' : 'guestLanding.prompts' + index)}
              </p>
              <SampleNotes selected={selected} toggle={toggle} />
            </div>
            <div className={s.gallery}>{drawings}</div>
            <div className={s.actions}>
              <div>
                {resume && <Button onClick={resume}>{t('ui.resume')}</Button>}
                <Button variant="primary" className={s.start} disabled={!ready} onClick={start}>
                  {t('guestLanding.start')}
                </Button>
              </div>
              <span>{t('guestLanding.guest')}</span>
            </div>
            <div className={s.cue}>
              <Button className={s.scroll} variant="quiet" onClick={advance}>
                <Icon className={s.arrow}>{back ? '↑' : '↓'}</Icon>
                {t('guestLanding.cues' + index)}
              </Button>
            </div>
          </main>
        </div>
        <div ref={travel} className={s.travel} aria-hidden="true" />
      </div>
      <LegalFooter />
    </>
  );
}
