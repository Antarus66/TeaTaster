import { useState } from 'react';
import { Button, Heading, Icon, Landscape, Text } from '@/design-system';
import LangControls from '@/features/shell/components/LangControls';
import { publicIdentity } from '@/shared/constants';
import type { Aroma } from '@/shared/models/wheel';
import { spring } from '@stories/review/springMist';
import { Art } from '@stories/WheelPickerPrototype/Art';
import { Gallery } from '@stories/WheelPickerPrototype/Gallery/Gallery';
import { Administrator } from '@stories/WheelPickerPrototype/Picker';
import { useLabels, type Choice } from '@stories/WheelPickerPrototype/catalog';
import {
  available,
  example,
  Removed,
  savedInk,
  Tasting,
  type Session,
} from '@stories/WheelPickerPrototype/Tasting';
import s from '@stories/WheelPickerPrototype/Study.module.css';

type Settings = {
  pickerEnabled: boolean;
  administrator: boolean;
  inProgress: boolean;
  savedPremium?: boolean;
};

export function Study({ pickerEnabled, administrator, inProgress, savedPremium }: Settings) {
  const { t, labels, names } = useLabels();
  const [standard, setStandard] = useState<Choice>('minimal');
  const [preview, show] = useState<Choice>();
  const initial = savedPremium ? savedInk : inProgress ? example : undefined;
  const [session, setSession] = useState<Session | undefined>(initial);
  const [previous, remember] = useState<Session>();
  const [infusion, setInfusion] = useState(1);
  const choice = session?.choice ?? (pickerEnabled && preview ? preview : standard);
  const review = session?.stage === 'review';
  const canChoose = pickerEnabled && !review;
  const selected = session?.picks
    .filter((item) => review || item.infusion === infusion)
    .map((item) => item.id);
  function choose(key: Choice) {
    if (!canChoose || choice === key) return;

    if (!session) {
      show(key);
      return;
    }

    const picks = available(key, session.picks);
    remember(picks.length < session.picks.length ? session : undefined);
    setSession({ ...session, choice: key, picks });
  }

  function undo() {
    if (!canChoose || !previous) return;

    setSession(previous);
    remember(undefined);
  }

  function start() {
    setSession({ stage: 'recording', choice, picks: [] });
  }

  function pick(id: string, group = infusion) {
    if (review) return;

    const original = session?.picks ?? [];
    const others = original.filter((item) => item.id !== id || item.infusion !== group);
    const picks =
      others.length === original.length ? [...original, { id, infusion: group }] : others;
    remember(undefined);
    setSession({ stage: 'recording', choice, picks });
  }

  const pickNote = (note: Aroma) => pick(note.id);
  function save() {
    if (!session?.picks.length) return;

    remember(undefined);
    setSession({ ...session, stage: 'review' });
  }

  function repeat() {
    setInfusion(1);
    show(undefined);
    setSession(undefined);
  }
  const props = { choice, standard, choose };
  const status = review ? t('profile.review') : session ? t('profile.current') : labels.new;
  return (
    <div className={s.page} data-step={session?.stage ?? 'start'}>
      <header className={s.header}>
        <Heading size="brand" className={s.wordmark}>
          <Icon glyph="Leaf" />
          {publicIdentity.displayName}
        </Heading>
        {administrator && <Administrator standard={standard} setStandard={setStandard} />}
        {canChoose && <Gallery {...props} />}
        <LangControls />
      </header>
      <main className={s.split}>
        <div className={s.title}>
          <span className={s.kicker}>{status}</span>
          <Heading level={1} size="display">
            {spring.tea.name}
          </Heading>
          <Text tone="muted">
            {spring.tea.type_name} · {spring.tea.producer} · {spring.tea.year}
          </Text>
        </div>
        <div className={s.large}>
          <Art
            choice={choice}
            selected={selected}
            pick={review ? undefined : pickNote}
            pinned={review ? session.pinned : undefined}
          />
        </div>
        <div className={s.actions}>
          <div className={s.controls}>
            {!review && (!canChoose || !session) && <Heading size="card">{names[choice]}</Heading>}
            {!session && (
              <>
                <Text tone="muted">{labels[choice]}</Text>
                <Button className={s.primary} variant="primary" data-start onClick={start}>
                  {t('degustation.start-degustation')}
                </Button>
                {canChoose && <Text tone="muted">{labels.switchHint}</Text>}
              </>
            )}
            {previous && canChoose && <Removed session={previous} target={choice} undo={undo} />}
            {session && (
              <Tasting
                session={session}
                infusion={infusion}
                setInfusion={setInfusion}
                pick={pick}
              />
            )}
          </div>
          {session &&
            (review ? (
              <Button className={s.primary} variant="primary" onClick={repeat} data-repeat>
                {t('ui.again')}
              </Button>
            ) : (
              <Button
                className={s.primary}
                variant="primary"
                onClick={save}
                disabled={!session.picks.length}
                data-save
              >
                {t('ui.saveTasting')}
              </Button>
            ))}
        </div>
        <div className={s.ink}>
          <Landscape scene="hills" />
        </div>
      </main>
    </div>
  );
}
