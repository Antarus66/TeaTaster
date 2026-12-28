import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import * as D from '@/design-system';
import { TeaForm } from '@/design-system/organisms/TeaForm/TeaForm';
import type { Details } from '@/shared/types/tea';
import { leaves, metrics } from '@stories/DesignStudyPrototype/fixture';
import { labels, type Props } from '@stories/TeaJournalPrototype/copy';
import s from '@stories/TeaJournalPrototype/journal.module.css';

type Tea = Details & { id: number; archived: boolean };
const blank: Details = { name: '', type: '', producer: '', year: '' };

export function Collection({ example }: Props) {
  const { lang, t, words } = example;
  const copy = labels[lang];
  const types = [words.oolong, copy.green, copy.black].map((name, i) => ({ name, id: i + 1 }));
  const [teas, setTeas] = useState<Tea[]>([
    { id: 1, name: words.tea, type: 1, producer: 'Cloud Ridge', year: 2026, archived: false },
    { id: 2, name: 'Longjing', type: 2, producer: 'West Lake', year: 2025, archived: false },
    { id: 3, name: 'Oriental Beauty', type: 1, producer: 'Hsinchu', year: 2024, archived: false },
    { id: 4, name: 'Dian Hong', type: 3, producer: 'Fengqing', year: 2025, archived: false },
    { id: 5, name: 'Gyokuro', type: 2, producer: 'Uji', year: 2024, archived: true },
  ]);
  const editor = useRef<HTMLFormElement>(null);
  const [editing, select] = useState<number | null>(1);
  const [details, set] = useState<Details>(teas[0]);
  const [open, show] = useState(false);
  const close = () => show(false);
  const reveal = () => show(true);
  function create() {
    select(null);
    set(blank);
  }
  function focusEditor() {
    editor.current?.querySelector('input')?.focus();
  }
  function add() {
    create();
    focusEditor();
  }
  function submit(event: FormEvent) {
    event.preventDefault();

    if (!details.name.trim()) return;

    const item = { ...details, id: editing ?? teas.length + 1, archived: false };
    setTeas(editing ? teas.map((tea) => (tea.id === editing ? item : tea)) : [item, ...teas]);
    create();
  }
  function row(tea: Tea) {
    const { id, name, archived, type, year, producer } = tea;
    const info = [types[Number(type) - 1].name, producer, year].filter(Boolean).join(' · ');
    const edit = () => {
      select(id);
      set(tea);
      focusEditor();
    };
    function move() {
      setTeas(teas.map((item) => (item.id === id ? { ...tea, archived: !archived } : item)));

      if (editing === id) create();
    }
    return (
      <div key={id} className={s.line} data-active={id === editing}>
        <D.TeaRow name={name} details={info}>
          {archived ? (
            <D.RestoreButton label={t('ui.restore') + ' ' + name} onRestore={move} />
          ) : (
            <D.ActionRow>
              <D.IconButton glyph="Pencil" aria-label={t('ui.edit') + ' ' + name} onClick={edit} />
              <D.IconButton
                glyph="Trash2"
                aria-label={t('ui.archive') + ' ' + name}
                onClick={move}
              />
            </D.ActionRow>
          )}
        </D.TeaRow>
      </div>
    );
  }
  const list = teas.filter((item) => !item.archived).map(row);
  const archived = teas.filter((item) => item.archived).map(row);
  return (
    <D.ListingLayout className={s.columns}>
      <section className={s.section}>
        <div className={s.row}>
          <D.Heading>
            {t('ui.myTeas')} · {list.length}
          </D.Heading>
          <div className={s.archive}>
            <D.Button variant="quiet" onClick={add}>
              + {t('ui.addTea')}
            </D.Button>
            <D.ArchiveButton open={open} label={t('ui.showArchive')} onOpen={reveal} />
          </div>
        </div>
        <div>{list}</div>
        <D.Text tone="muted">{t('ui.archiveHelp')}</D.Text>
      </section>
      <form ref={editor} onSubmit={submit} className={s.paper}>
        <D.Heading>{t(editing ? 'ui.updateTea' : 'ui.addTea')}</D.Heading>
        <TeaForm
          types={types}
          value={details}
          change={set}
          error={details.name && !details.name.trim() ? copy.required : undefined}
        />
        <D.ActionRow>
          <D.Button
            type="submit"
            variant="primary"
            disabled={!details.name.trim() || !details.type}
          >
            {t('ui.save')}
          </D.Button>
          <D.Button variant="quiet" onClick={create}>
            {t('ui.cancel')}
          </D.Button>
        </D.ActionRow>
        <D.Landscape scene="valley" />
      </form>
      <D.ArchiveDrawer
        open={open}
        onClose={close}
        title={t('ui.archivedTeas')}
        closeLabel={t('ui.close')}
      >
        {archived.length ? archived : t('ui.noArchive')}
      </D.ArchiveDrawer>
    </D.ListingLayout>
  );
}

export function History({ example }: Props) {
  const { lang, t, words, pours, index, choose } = example;
  const copy = labels[lang];
  const detail = useRef<HTMLDivElement>(null);
  const [filter, set] = useState(words.oolong);
  const [active, select] = useState(0);
  const records = [
    { name: words.tea, date: '12.05.2026', type: words.oolong, stars: 4 },
    { name: 'Longjing', date: '28.04.2026', type: copy.green, stars: 5 },
    { name: 'Oriental Beauty', date: '13.04.2026', type: words.oolong, stars: 3 },
  ];
  const clear = () => set('');
  const change = (e: ChangeEvent<HTMLSelectElement>) => {
    set(e.target.value);
    select(e.target.value === copy.green ? 1 : 0);
  };
  const visible = records.map((item, i) => {
    if (filter && item.type !== filter) return null;

    const view = () => {
      select(i);
      detail.current?.focus();
    };
    return (
      <D.RecordCard key={item.name} className={s.record} data-active={active === i}>
        <div className={s.row}>
          <span className={s.eyebrow}>{item.type}</span>
          <D.Text tone="muted">{item.date}</D.Text>
        </div>
        <D.Heading>{item.name}</D.Heading>
        <div className={s.row}>
          <D.Rating label={t('ui.rating')} unratedLabel={t('ui.unrated')} value={item.stars} />
          <D.Button variant="quiet" aria-pressed={i === active} onClick={view}>
            {copy.history} →
          </D.Button>
        </div>
      </D.RecordCard>
    );
  });
  const rows = pours.map(({ readings }, i) => {
    const fields = metrics.map((key, n) => ({
      key,
      label: t('ui.' + key),
      value: readings[key],
      unit: ['°C', 'ml', 'g', 's'][n],
    }));
    const pick = () => choose(i);
    const picks = pours[(i + active) % pours.length].picks.map((id) => {
      const aroma = leaves.get(id);
      return (
        aroma && (
          <D.FlavorChip
            key={id}
            variant="history"
            label={aroma.label(lang)}
            color={aroma.getColor()}
            className={s.chip}
          />
        )
      );
    });
    return (
      <D.ReviewRow
        key={i}
        label={t('ui.infusion', { number: i + 1 })}
        active={i === index}
        onSelect={pick}
      >
        <D.ChipList inline>{picks}</D.ChipList>
        <D.ReadingLine fields={fields} />
      </D.ReviewRow>
    );
  });
  return (
    <main className={s.columns}>
      <div className={s.stack}>
        <div className={s.filters}>
          <D.Icon glyph="Funnel" />
          <D.Select aria-label={t('ui.filter')} value={filter} onChange={change}>
            <option value="">{t('ui.allTypes')}</option>
            <option>{words.oolong}</option>
            <option>{copy.green}</option>
            <option>{copy.black}</option>
          </D.Select>
          {filter && (
            <D.FilterChip
              criterion={t('ui.teaType')}
              value={filter}
              removeLabel={t('ui.remove', { label: t('ui.teaType') + ' · ' + filter })}
              onRemove={clear}
            />
          )}
        </div>
        {visible}
      </div>
      {filter === copy.black ? (
        <D.EmptyState
          title={t('ui.noResults')}
          actions={<D.Button onClick={clear}>{t('ui.clear')}</D.Button>}
        >
          {t('ui.noResultsHelp')}
        </D.EmptyState>
      ) : (
        <div ref={detail} tabIndex={-1} className={s.paper}>
          <span className={s.eyebrow}>
            {records[active].date} · {t('ui.infusionCount', { count: 3 })}
          </span>
          <D.Heading>{records[active].name}</D.Heading>
          {rows}
          <D.Landscape scene="sail" />
        </div>
      )}
    </main>
  );
}
