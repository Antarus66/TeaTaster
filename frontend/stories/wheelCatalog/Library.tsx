import { useState, type ChangeEvent } from 'react';
import { Button, Heading, Input, Select } from '@/design-system';
import { library } from '@stories/wheelCatalog/data/editions';
import { explorationNames, reading, type Row as Design } from '@stories/wheelCatalog/data/model';
import { useLabels } from '@stories/wheelCatalog/labels';
import { Preview, specimen } from '@stories/wheelCatalog/Preview';
import s from '@stories/wheelCatalog/library.module.css';

function Row({
  row,
  select,
  active,
}: {
  row: Design;
  select: (id: string) => void;
  active: boolean;
}) {
  const labels = useLabels();
  const names = explorationNames(row);
  const inspect = () => select(row.id);
  return (
    <li
      className={s.row}
      data-name={row.name}
      data-collection={row.stage === 'edition' ? row.collection : undefined}
    >
      <Button className={s.identity} variant="quiet" onClick={inspect} aria-pressed={active}>
        <span
          aria-hidden="true"
          className={s.thumb}
          style={{ backgroundImage: 'url("' + specimen(row, 'wheel') + '")' }}
        />
        <span className={s.title}>
          {row.name}
          <small data-stage={row.stage}>{labels.stage[row.stage]}</small>
          {names.length > 0 && <small className={s.names}>{names.join(' · ')}</small>}
        </span>
      </Button>
    </li>
  );
}

export function Library() {
  const labels = useLabels();
  const [query, search] = useState('');
  const [filter, setFilter] = useState('');
  const [choice, select] = useState<string>();
  const { visible, selected } = reading(library, query, filter, choice);
  const update = (e: ChangeEvent<HTMLInputElement>) => search(e.target.value);
  const filterRows = (e: ChangeEvent<HTMLSelectElement>) => setFilter(e.target.value);
  const options = Object.entries(labels.stage).map(([value, label]) => (
    <option key={value} value={value}>
      {label}
    </option>
  ));
  const rows = visible.map((row) => (
    <Row key={row.id} row={row} active={selected === row} select={select} />
  ));
  return (
    <main className={s.page}>
      <header className={s.head}>
        <div className={s.heading}>
          <Heading level={1}>{labels.title}</Heading>
          <span role="status">
            {visible.length} / {library.length}
          </span>
        </div>
        <Input
          type="search"
          aria-label={labels.search}
          placeholder={labels.search}
          value={query}
          onChange={update}
        />
        <Select aria-label={labels.all} value={filter} onChange={filterRows}>
          <option value="">{labels.all}</option>
          {options}
        </Select>
      </header>
      {visible.length === 0 ? (
        <p className={s.empty}>{labels.empty}</p>
      ) : (
        <div className={s.body}>
          <div className={s.list}>
            <ul>{rows}</ul>
          </div>
          {selected && (
            <section className={s.reader}>
              <div aria-live="polite">
                <Heading size="review">{selected.name}</Heading>
              </div>
              <Preview key={selected.id} row={selected} />
            </section>
          )}
        </div>
      )}
    </main>
  );
}
