import {
  Button,
  FlavorChip,
  Heading,
  Icon,
  InfusionSelector,
  Text,
  type Intensity,
} from '@/design-system';
import { intensityLabel } from '@/design-system/labels/intensity';
import { artwork } from '@/design-system/profile/styles/catalog';
import type { Aroma } from '@/shared/models/wheel';
import {
  useLabels,
  wheels,
  type Choice,
  type SavedArtwork,
} from '@stories/WheelPickerPrototype/catalog';
import s from '@stories/WheelPickerPrototype/Study.module.css';

type Pick = { id: string; infusion: number; intensity?: Intensity };
export type Session = { choice: Choice; picks: Pick[] } & (
  { stage: 'recording' } | { stage: 'review'; pinned?: SavedArtwork }
);

// This historical wheel shares the T room vocabulary. Its original artwork is read-only.
export const savedInk: Session = {
  stage: 'review',
  choice: 'room',
  pinned: { style: 'brush', version: 'ink-brush-r1' },
  picks: [
    { id: 'lemon', infusion: 1, intensity: 2 },
    { id: 'rose', infusion: 1, intensity: 3 },
    { id: 'jasmine', infusion: 2, intensity: 4 },
    { id: 'cherry', infusion: 2, intensity: 2 },
  ],
};

export const example: Session = {
  choice: 'minimal',
  stage: 'recording',
  picks: [
    { id: 'jasmine', infusion: 1, intensity: 3 },
    { id: 'sample-0-1', infusion: 1, intensity: 2 },
    { id: 'jasmine', infusion: 2, intensity: 4 },
    { id: 'sample-3-9', infusion: 2, intensity: 1 },
  ],
};

export function available(choice: Choice, picks: Pick[]) {
  const valid = new Set(wheels[choice].tree.leaves().map((note) => note.id));
  return picks.filter((pick) => valid.has(pick.id));
}

function caption(choice: Choice, note: Aroma, language: string) {
  const name = note.label(language);
  const duplicate = wheels[choice].tree
    .leaves()
    .some((other) => note.id !== other.id && other.label(language) === name);
  return duplicate ? name + ' · ' + note.parent.label(language) : name;
}

export function Removed({
  session,
  target,
  undo,
}: {
  session: Session;
  target: Choice;
  undo: () => void;
}) {
  const { t, language, labels, names } = useLabels();
  const kept = available(target, session.picks);
  const missing = session.picks.filter((pick) => !kept.includes(pick));
  const rows = wheels[session.choice].tree
    .leaves()
    .filter((note) => missing.some((pick) => pick.id === note.id))
    .map((note) => {
      const infusions = missing
        .filter((pick) => pick.id === note.id)
        .map((pick) => t('ui.infusion', { number: pick.infusion }));
      return (
        <li key={note.id}>
          <strong>{caption(session.choice, note, language)}</strong>
          <span>{infusions.join(' · ')}</span>
        </li>
      );
    });
  return (
    <div className={s.removed} data-missing>
      <div role="status">
        <strong>
          {labels.removed} {names[target]}
        </strong>
        <ul className={s.missing}>{rows}</ul>
      </div>
      <Button variant="quiet" data-undo onClick={undo}>
        {labels.undo}
      </Button>
    </div>
  );
}

export function Tasting({
  session,
  infusion,
  setInfusion,
  pick,
}: {
  session: Session;
  infusion: number;
  setInfusion: (n: number) => void;
  pick: (id: string, group?: number) => void;
}) {
  const { t, language, labels, names } = useLabels();
  const { choice, picks, stage } = session;
  const review = stage === 'review';
  const edition = wheels[choice];
  const original = review && session.pinned?.style;
  const name = original
    ? t('styleGallery.' + artwork[original]) + ' · ' + t('styleGallery.' + original)
    : names[choice];
  const notes = edition.tree.leaves();

  function suggestion(note: Aroma) {
    const apply = () => pick(note.id);
    const active = picks.some((item) => item.id === note.id && item.infusion === infusion);
    return (
      <Button key={note.id} aria-pressed={active} data-example={note.id} onClick={apply}>
        {note.label(language)}
      </Button>
    );
  }
  const suggestions = notes.filter((note) => edition.examples.includes(note.id)).map(suggestion);

  const groups = [1, 2].map((number) => {
    const chips = picks
      .filter((item) => item.infusion === number)
      .map((item) => {
        const note = notes.find((n) => n.id === item.id);

        if (!note) return null;

        const label = caption(choice, note, language);
        const remove = () => pick(note.id, number);
        const chip = {
          label,
          color: note.getColor(),
          intensity: intensityLabel(t, item.intensity),
        };
        return review ? (
          <FlavorChip key={note.id} {...chip} variant="review" />
        ) : (
          <FlavorChip
            key={note.id}
            {...chip}
            variant="live"
            id={note.id}
            onRemove={remove}
            removeLabel={t('ui.remove', { label }) + ' · ' + t('ui.infusion', { number })}
          />
        );
      });

    if (!chips.length) return null;

    return (
      <div key={number} data-group={number} className={s.notes}>
        <Text tone="muted">{t('ui.infusion', { number })}</Text>
        {chips}
      </div>
    );
  });

  return (
    <>
      {review && (
        <div className={s.bound}>
          <Icon glyph="Lock" /> {labels.saved} · {name}
        </div>
      )}
      {!review && (
        <>
          <div className={s.track}>
            <Text>{t('ui.currentNumber')}</Text>
            <InfusionSelector
              numbers={[1, 2]}
              label={t('ui.chooseInfusion')}
              current={infusion}
              onChange={setInfusion}
            />
          </div>
          <Text className={s.suggest} tone="muted">
            {labels.sample}
          </Text>
          <div className={s.notes}>{suggestions}</div>
        </>
      )}
      <div className={s.selection} aria-live="polite">
        <Heading>{t('ui.selections')}</Heading>
        {picks.length ? groups : t('profile.empty')}
      </div>
    </>
  );
}
