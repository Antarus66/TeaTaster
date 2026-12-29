import { Thumbnail } from '@/design-system/organisms/StyleGallery/Thumbnail';
// Revision 2 combines A's creation form with B's table, keyed by named wheel.
import { useRef, type ChangeEvent, type FormEvent } from 'react';
import { Button, Link, FormField, Heading, Input, Select } from '@/design-system';
import { Sample } from '@/design-system/organisms/NamedWheels/Sample';
import { useLabels } from '@/design-system/organisms/NamedWheels/labels';
import {
  collections,
  compatible,
  type Props,
  useNamedWheels,
  type Manager,
  type Wheel,
} from '@/design-system/organisms/NamedWheels/state';
import s from '@/design-system/organisms/NamedWheels/NamedWheels.module.css';

type ChoiceProps = { manager: Manager; item: Wheel };
function Choices({ manager, item }: ChoiceProps) {
  const l = useLabels();
  const row = manager.pending[item.id] ?? item;
  const designs = manager.choices.map((d) => (
    <option key={d.style} value={d.style}>
      {d.name}
    </option>
  ));
  const options = collections.map((c) => (
    <option key={c} disabled={!compatible(row.design, c)}>
      {c}
    </option>
  ));
  function changeDrawing(e: ChangeEvent<HTMLSelectElement>) {
    const design = manager.choices.find((d) => d.style === e.target.value);

    if (design) manager.update({ ...row, design });
  }
  function changeCollection(e: ChangeEvent<HTMLSelectElement>) {
    const collection = collections.find((c) => c === e.target.value);

    if (collection) manager.update({ ...row, collection });
  }
  const design = (
    <Select
      aria-label={!manager.creating && item.name ? l.design + ' · ' + item.name : l.design}
      name="design"
      value={row.design.style}
      onChange={changeDrawing}
    >
      {designs}
    </Select>
  );
  const collection = (
    <Select
      aria-label={!manager.creating && item.name ? l.collection + ' · ' + item.name : l.collection}
      name="collection"
      value={row.collection}
      onChange={changeCollection}
    >
      {options}
    </Select>
  );

  if (manager.creating) {
    return (
      <>
        <FormField label={l.design}>{design}</FormField>
        <FormField label={l.collection}>{collection}</FormField>
      </>
    );
  }

  return (
    <>
      <td>{design}</td>
      <td>{collection}</td>
    </>
  );
}

function WheelRow({ manager, item }: ChoiceProps) {
  const l = useLabels();

  const pending = manager.pending[item.id];
  const draft = pending ?? item;
  const choose = () => manager.choose(item.id);
  const selected = item.id === manager.active;
  return (
    <tr data-wheel={item.id} data-selected={selected}>
      <th scope="row">
        <Button className={s.open} onClick={choose} aria-pressed={selected}>
          <span className={s.small}>
            {compatible(draft.design, draft.collection) && (
              <Thumbnail
                style={draft.design.style}
                view="wheel"
                teaWheel={draft.collection === 'TeaWheel'}
              />
            )}
          </span>
          <span>
            {item.name}
            {pending && <small>{l.changed}</small>}
          </span>
        </Button>
      </th>
      <Choices manager={manager} item={item} />
    </tr>
  );
}

function Table({ manager }: { manager: Manager }) {
  const l = useLabels();
  const rows = manager.wheels.map((w) => <WheelRow key={w.id} item={w} manager={manager} />);
  return (
    <div className={s.scroll}>
      <table className={s.names} aria-label={l.wheels}>
        <thead>
          <tr>
            <th scope="col">{l.name}</th>
            <th scope="col">{l.design}</th>
            <th scope="col">{l.collection}</th>
          </tr>
        </thead>
        <tbody>{rows}</tbody>
      </table>
    </div>
  );
}

function Fields({ manager: m }: { manager: Manager }) {
  const l = useLabels();
  const change = (e: ChangeEvent<HTMLInputElement>) =>
    m.update({ ...m.wheel, name: e.target.value });
  const modified = m.creating || !!m.pending[m.active];
  const issue = m.request.status === 'failed' ? m.request.error : undefined;
  const error = issue === 'name' ? l.badName : undefined;
  const status = m.wheel.design.premium ? l.premium : l.free;
  return (
    <div className={s.fields}>
      <FormField label={l.name} error={error}>
        <Input
          name="wheelName"
          maxLength={100}
          value={m.wheel.name}
          placeholder={l.nameHint}
          onChange={change}
        />
      </FormField>
      <div role="status" className={s.status}>
        {m.incompatible ? (
          l.unsupported
        ) : (
          <>
            {m.request.status === 'saved' && m.request.id === m.active && (
              <strong>{l.saved} · </strong>
            )}
            {status}
            {m.creating && ' · ' + l.disabled}
          </>
        )}
      </div>
      {issue && issue !== 'name' && <p role="alert">{l[issue]}</p>}
      {m.request.status === 'unknown' && <p role="alert">{l.unknown}</p>}
      {m.request.status === 'pending' && <p role="status">{l.saving}</p>}
      <div className={s.actions}>
        <Button
          form="named-wheel"
          type="submit"
          variant="primary"
          data-save=""
          disabled={m.incompatible || !modified}
        >
          {m.creating ? l.title : l.save}
        </Button>
        {(m.creating || modified) && (
          <Button data-cancel="" onClick={m.reset}>
            {l.cancel}
          </Button>
        )}
      </div>
    </div>
  );
}

export type {
  Props as NamedWheelProps,
  Command,
  Result,
  Problem,
  Assignment,
} from '@/design-system/organisms/NamedWheels/state';
export { useLabels as useWheelLabels } from '@/design-system/organisms/NamedWheels/labels';
export function NamedWheels(props: Props) {
  const m = useNamedWheels(props);
  const l = useLabels();
  const title = useRef<HTMLHeadingElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const preview = <Sample b={{ ...m.wheel, incompatible: m.incompatible }} />;
  function add() {
    m.add();
    title.current?.focus();
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    const saved = await m.save();

    if (m.creating && saved) {
      title.current?.focus();
      requestAnimationFrame(() =>
        list.current
          ?.querySelector('tr[data-selected=true]')
          ?.scrollIntoView?.({ block: 'nearest' }),
      );
    }
  }
  return (
    <>
      <main className={s.page}>
        <div className={s.trail}>
          <Link href="/" onClick={props.onBack}>
            ← {l.back}
          </Link>
          {props.staffList ? <Link href={props.staffList}>{l.admin}</Link> : <span>{l.admin}</span>}
        </div>
        <div className={s.top}>
          <Heading ref={title} tabIndex={-1} level={1} size="page">
            {m.creating ? l.title : l.wheels + ' · ' + m.wheels.length}
          </Heading>
          {!m.creating && (
            <Button variant="primary" onClick={add} disabled={m.locked} data-new="">
              {l.newWheel}
            </Button>
          )}
        </div>
        <form id="named-wheel" onSubmit={submit} className={s.named}>
          <fieldset disabled={m.locked}>
            {m.creating ? (
              <div className={s.form}>
                <div className={s.column}>
                  <Heading level={2} size="card">
                    {l.pairing}
                  </Heading>
                  <Choices item={m.wheel} manager={m} />
                  <Fields manager={m} />
                </div>
                {preview}
              </div>
            ) : !m.wheels.length ? (
              <p role="status">{l.empty}</p>
            ) : (
              <div className={s.editor} ref={list}>
                <Table manager={m} />
                <div className={s.side}>
                  {preview}
                  <Fields manager={m} />
                </div>
              </div>
            )}
          </fieldset>
          {m.request.status === 'unknown' && <Button type="submit">{l.retry}</Button>}
          <p className={s.explain}>{l.reuse}</p>
        </form>
      </main>
    </>
  );
}
