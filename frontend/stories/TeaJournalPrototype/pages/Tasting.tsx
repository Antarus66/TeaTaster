import { useState, type FormEvent } from 'react';
import * as D from '@/design-system';
import { intensityLabel, strengthLabels } from '@/design-system/labels/intensity';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { MetadataForm } from '@/design-system/organisms/MetadataForm/MetadataForm';
import { useSquare } from '@/shared/hooks';
import type { Metadata, Intensity } from '@/shared/types/tasting';
import { tree, leaves, metrics, type Example } from '@stories/DesignStudyPrototype/fixture';
import { labels, type Props } from '@stories/TeaJournalPrototype/copy';
import s from '@stories/TeaJournalPrototype/journal.module.css';

function Picks({ example }: { example: Example }) {
  const { t, lang, current, index, remove } = example;
  const chips = current.picks.map((id) => {
    const aroma = leaves.get(id);

    if (!aroma) return null;

    const label = aroma.label(lang);
    return (
      <D.FlavorChip
        key={id}
        id={id}
        className={s.chip}
        label={label}
        color={aroma.getColor()}
        variant="live"
        infusion={index + 1}
        removeLabel={t('ui.remove', { label }) + ' · ' + t('ui.infusion', { number: index + 1 })}
        onRemove={remove}
        intensity={intensityLabel(t, current.strengths[id])}
      />
    );
  });
  return (
    <D.InfusionGroup variant="ruled" current heading={t('ui.infusion', { number: index + 1 })}>
      <D.ChipList aria-live="polite" className={s.picks}>
        {chips}
      </D.ChipList>
      <D.Text tone="muted">{t(chips.length ? 'ui.intensityHint' : 'ui.pickHint')}</D.Text>
    </D.InfusionGroup>
  );
}

export function Tasting({ example, edition }: Props) {
  const { t, words, current, index, choose, pours, pick, addStrength } = example;
  const { size, ref } = useSquare();
  const [details, set] = useState<Metadata>({
    notes: words.note,
    rating: 4,
    brewing: Object.fromEntries(pours.map((pour, i) => [i + 1, pour.readings])),
  });
  const [saved, setSaved] = useState('');
  const state = JSON.stringify([pours, details]);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSaved(state);
  };
  const select = (value: number) => choose(value - 1);
  const [expanded, show] = useState(false);
  const toggle = () => show(!expanded);
  const numbers = pours.map((_, i) => i + 1);
  const summary = pours.map((pour, i) => (
    <div className={s.row} key={i}>
      <span>{t('ui.infusion', { number: i + 1 })}</span>
      {t('ui.picks', { total: pour.picks.length })}
    </div>
  ));
  const toolbar = (
    <D.ScrollToolbar>
      <D.InfusionSelector
        numbers={numbers}
        current={index + 1}
        label={t('ui.chooseInfusion')}
        onChange={select}
      />
    </D.ScrollToolbar>
  );
  const left = (
    <D.ScrollPanel title={t('ui.selections')} toolbar={toolbar} className={s.scroll}>
      <D.ScrollTray decoration={edition !== 'botanical' && <D.Landscape scene="bamboo" />}>
        <Picks example={example} />
        <D.ScrollSummary aria-expanded={expanded} onClick={toggle}>
          {t('ui.overview')} {expanded ? '−' : '+'}
        </D.ScrollSummary>
        {expanded && summary}
      </D.ScrollTray>
    </D.ScrollPanel>
  );
  const footer = (
    <D.Button type="submit" variant="primary" disabled={!example.canSave}>
      {saved === state ? words.example : t('ui.saveTasting')}
    </D.Button>
  );
  const right = (
    <D.ScrollPanel title={t('ui.details')} className={s.scroll}>
      <D.ScrollForm
        onSubmit={submit}
        footer={footer}
        decoration={edition !== 'botanical' && <D.Landscape scene="valley" />}
      >
        <MetadataForm live value={details} keys={[index + 1]} change={set} />
      </D.ScrollForm>
    </D.ScrollPanel>
  );
  return (
    <D.WorkspaceLayout className={s.work} left={left} right={right}>
      <div className={s.wheel} ref={ref}>
        {size > 0 && (
          <AromaCircle
            key={index}
            width={size}
            aromaTree={tree}
            selected={current.picks}
            onPick={pick}
            intensity={{ values: current.strengths, change: addStrength }}
          />
        )}
      </div>
    </D.WorkspaceLayout>
  );
}

function Assignment({ example }: { example: Example }) {
  const { t, lang } = example;
  const [number, select] = useState(2);
  const [checked, mark] = useState([1, 2]);
  const start = Math.floor((number - 1) / 5) * 5;
  const occupied = [0, 5, 10, 15].map((offset) =>
    checked.some((n) => n > offset && n <= offset + 5),
  );
  const range = (first: number) => select(first + 1);
  const numbers = Array.from({ length: 5 }, (_, i) => start + i + 1);
  const boxes = numbers.map((n) => {
    const toggle = () =>
      mark(checked.includes(n) ? checked.filter((value) => value !== n) : [...checked, n]);
    return (
      <D.CheckboxCell
        key={n}
        aria-label={t('ui.infusion', { number: n })}
        checked={checked.includes(n)}
        onChange={toggle}
      />
    );
  });
  return (
    <section className={s.section}>
      <div className={s.row}>
        <D.Heading>{t('ui.shortInfusion')}</D.Heading>
        <D.NumberStepper
          label={t('ui.number')}
          previousLabel={t('ui.prevInfusion')}
          nextLabel={t('ui.nextInfusion')}
          value={number}
          onChange={select}
        />
      </div>
      <D.InfusionRanges
        start={start}
        onChange={range}
        occupied={occupied}
        label={t('ui.infusionRanges')}
        occupiedLabel={t('ui.rangeHasPicks')}
      />
      <div className={s.matrix}>
        <D.InfusionSelector
          numbers={numbers}
          current={number}
          label={t('ui.chooseInfusion')}
          onChange={select}
        />
        <div>{boxes}</div>
      </div>
      <div className={s.inline}>
        <D.Icon glyph="Leaf" />
        {leaves.get('lemon')?.label(lang)} · {t('ui.infusionCount', { count: checked.length })}
      </div>
    </section>
  );
}

export function Infusions({ example }: Props) {
  const { t, lang } = example;
  const copy = labels[lang];
  const [strength, rate] = useState<Intensity | undefined>(3);
  const [values, set] = useState<Record<string, string>>(example.current.readings);
  const fields = metrics.map((key) => ({
    key,
    label: t('ui.' + key),
    value: values[key],
    unit: '',
  }));
  const update = (key: string, value: string) => set({ ...values, [key]: value });
  const reset = () => rate(strength);

  const jasmine = leaves.get('jasmine');

  if (!jasmine) return null;

  const name = jasmine.label(lang);
  const names = strengthLabels(t);
  return (
    <main className={s.columns}>
      <div className={s.stack}>
        <Assignment example={example} />
        <section className={s.section}>
          <div className={s.row}>
            <D.Heading>{copy.scale}</D.Heading>
            <D.FlavorChip
              variant="review"
              label={name}
              color={jasmine.getColor()}
              intensity={intensityLabel(t, strength)}
              className={s.chip}
            />
          </div>
          <D.IntensitySlider
            label={t('ui.intensityFor', { aroma: name })}
            labels={names}
            value={strength}
            onChange={rate}
            preview={strength ? undefined : 0}
            onCancel={reset}
          />
        </section>
      </div>
      <div className={s.stack}>
        <D.Panel className={s.section}>
          <D.Heading>{t('ui.brewing')}</D.Heading>
          <D.BrewingFields title={copy.values} fields={fields} min={0} onChange={update} />
          <D.Divider />
          <D.BrewingSummary fields={fields} empty="—" />
        </D.Panel>
        <D.Landscape scene="terraces" />
      </div>
    </main>
  );
}
