import type { ChangeEvent } from 'react';
import {
  Button,
  ChipList,
  FlavorChip,
  FormField,
  Heading,
  Input,
  Rating,
  Textarea,
} from '@/design-system';
import { intensityLabel } from '@/design-system/labels/intensity';
import { countLabel } from '@/shared/i18n/format';
import {
  invalidReading,
  leaves,
  metrics,
  type Example,
} from '@stories/DesignStudyPrototype/fixture';
import { Artwork } from '@stories/DesignStudyPrototype/Artwork';
import s from '@stories/DesignStudyPrototype/Study.module.css';

export type Props = { example: Example };

export function Identity({ example }: { example: Example }) {
  const { direction, words } = example;
  return (
    <div className={s.identity}>
      <div>
        <span className={s.kicker}>{words.oolong} · 2026</span>
        <Heading level={1} size="display" className={s.tea}>
          {words.tea}
        </Heading>
        <span className={s.origin}>Cloud Ridge</span>
      </div>
      <div className={s.art}>
        <Artwork direction={direction} />
      </div>
    </div>
  );
}

export function Infusions({ example }: Props) {
  const { t, index, choose, pours, direction, lang } = example;
  const previous = () => choose(index - 1);
  const next = () => choose(index + 1);
  const step = direction === 'B';
  const choices = pours.map(({ picks }, i) => {
    const select = () => choose(i);
    const number = String(i + 1).padStart(2, '0');
    return (
      <Button key={i} onClick={select} aria-pressed={i === index} data-infusion={i + 1}>
        {t('ui.infusion', { number })}
        {direction === 'C' && <span className={s.count}>{countLabel(picks.length, lang)}</span>}
      </Button>
    );
  });

  return (
    <div role="group" aria-label={t('ui.chooseInfusion')} className={s.selector}>
      {step ? (
        <>
          <Button
            variant="icon"
            aria-label={t('ui.prevInfusion')}
            disabled={index === 0}
            onClick={previous}
          >
            ←
          </Button>
          <span aria-live="polite">
            {t('ui.infusion', { number: index + 1 })}{' '}
            <span className={s.count}>/ {pours.length}</span>
          </span>
          <Button
            variant="icon"
            aria-label={t('ui.nextInfusion')}
            disabled={index === pours.length - 1}
            onClick={next}
          >
            →
          </Button>
        </>
      ) : (
        choices
      )}
    </div>
  );
}

export function Flavors({ example }: Props) {
  const { t, lang, current, index, remove } = example;
  const chips = current.picks.map((id) => {
    const aroma = leaves.get(id);

    if (!aroma) return null;

    const label = aroma.label(lang);
    const removeLabel = t('ui.remove', { label }) + ' · ' + t('ui.infusion', { number: index + 1 });
    return (
      <FlavorChip
        key={id}
        id={id}
        variant="live"
        color={aroma.getColor()}
        label={label}
        className={s.flavor}
        infusion={index + 1}
        removeLabel={removeLabel}
        intensity={intensityLabel(t, current.strengths[id])}
        onRemove={remove}
      />
    );
  });

  return (
    <div className={s.flavors}>
      <ChipList aria-live="polite" className={s.chips}>
        {chips}
      </ChipList>
      <div className={s.hint}>{t(chips.length ? 'ui.intensityHint' : 'ui.pickHint')}</div>
    </div>
  );
}

export function Brewing({ example }: Props) {
  const { t, measure, current } = example;
  const fields = metrics.map((key) => {
    const value = current.readings[key];
    const change = (e: ChangeEvent<HTMLInputElement>) => measure(key, e.target.value);
    const error = invalidReading(value) ? t('ui.invalidMeasurement') : undefined;
    return (
      <FormField key={key} label={t('ui.' + key)} error={error}>
        <Input value={value} inputMode="decimal" onChange={change} name={key} className={s.field} />
      </FormField>
    );
  });
  return (
    <section className={s.brewing}>
      <Heading size="card" className={s.subhead}>
        {t('ui.brewing')}
      </Heading>
      <div className={s.measures}>{fields}</div>
    </section>
  );
}

export function Notes({ example }: Props) {
  const { notes, t, setNotes } = example;
  const write = (e: ChangeEvent<HTMLTextAreaElement>) => setNotes(e.target.value);

  return (
    <FormField className={s.notes} label={t('ui.notes')}>
      <Textarea className={s.field} rows={2} value={notes} onChange={write} />
    </FormField>
  );
}

export function Stars({ example }: Props) {
  return (
    <div className={s.stars}>
      <span>{example.t('ui.rating')}</span>
      <Rating
        label={example.t('ui.rating')}
        unratedLabel={example.t('ui.unrated')}
        value={example.rating}
        onChange={example.setRating}
      />
    </div>
  );
}

export function Save({ example }: Props) {
  const { t, words, saved, canSave, save } = example;
  return (
    <Button variant="primary" data-save="" className={s.primary} disabled={!canSave} onClick={save}>
      <span aria-live="polite">{saved ? '✓ ' + words.example : t('ui.saveTasting')}</span>
    </Button>
  );
}
