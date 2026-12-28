import { publicIdentity } from '@/shared/constants';
import { useState, type ChangeEvent } from 'react';
import * as D from '@/design-system';
import { Artwork, Seal } from '@stories/DesignStudyPrototype/Artwork';
import { leaves } from '@stories/DesignStudyPrototype/fixture';
import { labels, scenes, type Props, folio } from '@stories/TeaJournalPrototype/copy';
import s from '@stories/TeaJournalPrototype/journal.module.css';

const roles = ['paper', 'panel', 'ink', 'green', 'star'];
const glyphs = [
  'Leaf',
  'History',
  'Pencil',
  'Funnel',
  'ArchiveRestore',
  'Trash2',
  'Menu',
  'X',
] as const;

export function Foundations({ example, edition }: Props) {
  const { t, words, lang, current } = example;
  const copy = labels[lang];
  const [scene, setScene] = useState(0);
  const previous = () => setScene((scene + scenes.length - 1) % scenes.length);
  const next = () => setScene((scene + 1) % scenes.length);
  const swatches = roles.map((role, i) => (
    <div key={role}>
      <i style={{ background: 'var(--tt-color-' + role + ')' }} />
      {words.colors[i]}
    </div>
  ));
  const icons = glyphs.map((glyph) => <D.Icon glyph={glyph} key={glyph} />);
  const spacing = [4, 8, 12, 16, 24, 32, 40].map((n) => (
    <div key={n}>
      <i style={{ width: 'var(--tt-space-' + n + ')' }} />
      {n}
    </div>
  ));
  const flavors = current.picks.map((id) => {
    const aroma = leaves.get(id);
    return (
      aroma && (
        <D.Chip className={s.chip} key={id} color={aroma.getColor()} variant="history">
          {aroma.label(lang)}
        </D.Chip>
      )
    );
  });
  return (
    <main className={s.stack}>
      <div className={s.columns}>
        <D.Surface className={s.specimen}>
          <div className={s.row}>
            <span className={s.eyebrow}>{words.oolong} · 2026</span>
            <span className={s.stamp}>
              <D.Star filled /> 4 / 5
            </span>
          </div>
          <div className={s.tea}>
            <D.Heading size="display">{words.tea}</D.Heading>
            <D.Text tone="lead">Cloud Ridge · Taiwan</D.Text>
          </div>
          <D.Text className={s.note}>{words.note}</D.Text>
          <D.ChipList>{flavors}</D.ChipList>
          <D.Divider />
          <div className={s.row}>
            <D.Text tone="muted">85 °C　·　150 ml　·　30 s</D.Text>
            <D.Text tone="caption">12.05.2026</D.Text>
          </div>
          {edition === 'wash' && <D.Landscape scene="pine" />}
        </D.Surface>
        <div className={s.stack}>
          <section className={s.section}>
            <D.Heading>{copy.paper}</D.Heading>
            <div className={s.swatches}>{swatches}</div>
          </section>
          <section className={s.section}>
            <D.Heading>{words.type}</D.Heading>
            <div className={s.types}>
              <b>Aa</b>
              <div>
                <D.Text>Lora</D.Text>
                <D.Text tone="muted">{words.tea} · 48 / 24</D.Text>
              </div>
              <strong>Aa</strong>
              <div>
                <D.Text>System UI</D.Text>
                <D.Text tone="muted">{t('ui.notes')} · 16 / 14</D.Text>
              </div>
            </div>
          </section>
        </div>
      </div>
      <div className={s.trio}>
        <section className={s.section}>
          <D.Heading>{copy.marks}</D.Heading>
          <div className={s.marks}>
            <Seal />
            <svg viewBox="-54 -54 108 108" aria-hidden="true">
              <D.ArcLabel
                radius={43}
                label={publicIdentity.displayName.toUpperCase()}
                length={103}
                size={11}
                weight={600}
                reverse={false}
              />
              <g transform="translate(-35 -35) scale(.65)">
                <Artwork direction="A" />
              </g>
              <D.ArcLabel
                radius={44}
                rotation={180}
                label="2026"
                length={40}
                size={11}
                weight={500}
                reverse
              />
            </svg>
            <D.Avatar alt="Lin" />
          </div>
          <div className={s.row}>{icons}</div>
        </section>
        <section className={s.section}>
          <D.Heading>{copy.rhythm}</D.Heading>
          <div className={s.rhythm}>{spacing}</div>
        </section>
        <section className={s.section}>
          <div className={s.row}>
            <D.Heading>{copy.art}</D.Heading>
            <div className={s.inline}>
              <D.Button variant="icon" aria-label={t('ui.previous')} onClick={previous}>
                ←
              </D.Button>
              <span aria-live="polite">{folio(scene)} / 10</span>
              <D.Button variant="icon" aria-label={t('ui.next')} onClick={next}>
                →
              </D.Button>
            </div>
          </div>
          <D.Landscape scene={scenes[scene]} />
        </section>
      </div>
    </main>
  );
}

export function Controls({ example }: Props) {
  const { t, lang, words, rating, setRating, notes, setNotes, save, saved } = example;
  const copy = labels[lang];
  const [year, setYear] = useState('2027');
  const [name, setName] = useState(words.tea);
  const [type, setType] = useState(words.oolong);
  const [checked, check] = useState(true);
  const [snapshot, saveFields] = useState('');
  const changeName = (e: ChangeEvent<HTMLInputElement>) => setName(e.target.value);
  const changeYear = (e: ChangeEvent<HTMLInputElement>) => setYear(e.target.value);
  const changeType = (e: ChangeEvent<HTMLSelectElement>) => setType(e.target.value);
  const changeNotes = (e: ChangeEvent<HTMLTextAreaElement>) => setNotes(e.target.value);
  const toggle = () => check(!checked);
  const invalid = !/^\d{4}$/.test(year) || Number(year) < 1900 || Number(year) > 2026;
  const state = JSON.stringify([year, name, type, checked]);
  function confirm() {
    save();
    saveFields(state);
  }
  function cancel() {
    setYear('2026');
    setName(words.tea);
    setType(words.oolong);
    setNotes(words.note);
    setRating(4);
    check(true);
    saveFields('');
  }
  const clear = () => setNotes('');
  return (
    <main className={s.columns}>
      <D.Panel className={s.section}>
        <D.Heading>{copy.field}</D.Heading>
        <D.FormField label={t('ui.teaName')} error={!name.trim() ? copy.required : undefined}>
          <D.Input value={name} onChange={changeName} />
        </D.FormField>
        <div className={s.pair}>
          <D.FormField label={t('ui.teaType')}>
            <D.Select value={type} onChange={changeType}>
              <option>{words.oolong}</option>
              <option>{copy.green}</option>
              <option>{copy.black}</option>
            </D.Select>
          </D.FormField>
          <D.FormField label={t('ui.year')} error={invalid ? copy.check : undefined}>
            <D.Input type="number" value={year} onChange={changeYear} />
          </D.FormField>
        </div>
        <D.FormField
          label={t('ui.notes')}
          action={<D.IconButton glyph="X" aria-label={t('ui.clearFields')} onClick={clear} />}
        >
          <D.Textarea rows={3} value={notes} onChange={changeNotes} />
        </D.FormField>
        <label className={s.inline}>
          <D.Checkbox checked={checked} onChange={toggle} />
          {t('ui.includeNotes')}
        </label>
        <D.ActionRow>
          <D.Button variant="primary" disabled={invalid || !name.trim()} onClick={confirm}>
            {t('ui.save')}
          </D.Button>
          <D.Button variant="quiet" onClick={cancel}>
            {t('ui.cancel')}
          </D.Button>
        </D.ActionRow>
        {saved && snapshot === state && <D.Text role="status">{words.example}</D.Text>}
      </D.Panel>
      <div className={s.stack}>
        <section className={s.section}>
          <D.Heading>{copy.states}</D.Heading>
          <div className={s.inline}>
            <D.Button variant="primary" onClick={cancel}>
              {words.reset}
            </D.Button>
            <D.Button onClick={clear}>{t('ui.clearFields')}</D.Button>
            <D.Button variant="quiet" onClick={cancel}>
              {t('ui.cancel')}
            </D.Button>
          </div>
          <div className={s.inline}>
            <D.Button variant="primary" busy>
              {t('ui.loading')}
            </D.Button>
            <D.Button disabled>{t('ui.unavailable')}</D.Button>
            <D.Link href="#rating">{t('ui.rating')} ↓</D.Link>
          </div>
        </section>
        <section className={s.section} id="rating">
          <D.Heading>{t('ui.rating')}</D.Heading>
          <div className={s.row}>
            <D.Rating
              label={t('ui.rating')}
              value={rating}
              unratedLabel={t('ui.unrated')}
              onChange={setRating}
            />
            <D.Text>{rating ? rating + ' / 5' : t('ui.unrated')}</D.Text>
          </div>
          <D.Divider />
          <div className={s.row}>
            <D.Text tone="muted">{t('ui.history')}</D.Text>
            <D.Rating label={t('ui.rating')} value={4} unratedLabel={t('ui.unrated')} />
          </div>
        </section>
        <D.Landscape scene="bridge" />
      </div>
    </main>
  );
}
