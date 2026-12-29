import { useTranslation } from 'react-i18next';
import { ReorderHandle } from '@/design-system/molecules/records/ReorderHandle/ReorderHandle';
import {
  useWheelOrder,
  type SaveOrder,
  type WheelSection,
} from '@/design-system/organisms/WheelAvailability/order';
import { Button, Heading, Icon, Link } from '@/design-system';
import { publicIdentity } from '@/shared/constants';
import { familyDrawing, isPaidWheel, resolveDrawing, usesTeaWheel } from '@/shared/models/wheel';
import { languageFor } from '@/shared/i18n/format';
import { Thumbnail } from '@/design-system/organisms/StyleGallery/Thumbnail';
import { WheelPreview } from '@/design-system/organisms/StyleGallery/WheelPreview/WheelPreview';
import {
  premiumName,
  isPremium,
  previewDrawing,
  stockName,
  type TastingStyle,
} from '@/design-system/profile/styles/catalog';
import { labels } from '@/design-system/organisms/WheelAvailability/labels';
import s from '@/design-system/organisms/WheelAvailability/WheelAvailability.module.css';

export type { WheelOrder, OrderResult } from '@/design-system/organisms/WheelAvailability/order';

export type WheelRow = Readonly<{
  id: string;
  style: TastingStyle;
  key?: string;
  name?: string;
  artwork_version?: number;
  composition?: 'TeaWheel' | 'TeaRoom';
  premium?: boolean;
  publication?: number;
  primary: boolean;
  enabled: boolean;
}>;
export type WheelAction = 'enable' | 'disable' | 'default';
type Props = {
  rows: readonly WheelRow[];
  back?: string;
  embedded?: boolean;
  conflict?: boolean;
  onReorder: SaveOrder;
  onRefresh: (conflict: boolean) => void;
  error?: boolean;
  onChange: (choice: string, action: WheelAction) => void;
};

function sectionOf(row: WheelRow): WheelSection {
  return isPremium(row.style) || isPaidWheel(row) ? 'premium' : 'free';
}

function supported(row: WheelRow) {
  if (row.composition || row.premium !== undefined) return resolveDrawing(row) !== undefined;

  if (row.key === 'cloudy-mountains' || row.style === 'cloudy-mountains') {
    return resolveDrawing(row) === 'cloudy-mountains';
  }

  return true;
}

type RowProps = {
  item: WheelRow;
  onChange: Props['onChange'];
  locked: boolean;
  handle: React.ReactNode;
  title: string;
};

function AvailabilityRow({ item, onChange, locked, handle, title }: RowProps) {
  const { i18n } = useTranslation();
  const copy = labels[languageFor(i18n.language).key];
  const { style, id, primary, enabled } = item;
  const preview = isPremium(style);

  const change = () => onChange(id, enabled ? 'disable' : 'enable');
  const makeDefault = () => onChange(id, 'default');

  return (
    <li className={s.item} data-id={id} data-on={enabled}>
      {handle}
      <span className={s.art} aria-hidden="true" inert>
        {item.composition ? (
          <Thumbnail style={style} view="wheel" teaWheel={usesTeaWheel(item)} />
        ) : (
          <WheelPreview
            wheel={preview ? style : previewDrawing[style]}
            face={familyDrawing(item)}
            teaWheel={usesTeaWheel(item)}
            open={false}
            phone
          />
        )}
      </span>
      <div className={s.title}>
        <strong>{title}</strong>
      </div>
      <div className={s.default}>
        {primary && (
          <span className={s.tag}>
            <Icon glyph="Lock" />
            {copy.current}
          </span>
        )}
        {!primary && !preview && !isPaidWheel(item) && enabled && (
          <Button
            variant="quiet"
            className={s.make}
            disabled={locked}
            data-make={id}
            aria-label={copy.makeDefault + ' · ' + title}
            onClick={makeDefault}
          >
            {copy.makeDefault}
          </Button>
        )}
      </div>
      <Button
        className={s.toggle}
        variant="quiet"
        role="switch"
        id={'wheel-' + id}
        aria-label={title}
        aria-checked={enabled}
        disabled={primary || locked}
        onClick={change}
      >
        {enabled ? copy.on : copy.off}
        <span aria-hidden="true" />
      </Button>
    </li>
  );
}

function visibleRank(rows: readonly WheelRow[], id: string) {
  const enabled = rows.filter((row) => row.enabled);
  const rank = enabled.findIndex((row) => row.id === id) + 1;
  return { rank: rank || undefined, position: rank ? rank + '/' + enabled.length : undefined };
}

type GroupProps = {
  section: WheelSection;
  embedded?: boolean;
  rows: readonly WheelRow[];
  order: Omit<ReturnType<typeof useWheelOrder>, 'page'>;
  onChange: Props['onChange'];
};
function Group({ embedded, section, rows, order, onChange }: GroupProps) {
  const { t, i18n } = useTranslation();
  const copy = labels[languageFor(i18n.language).key];
  const choices = order.arrange(
    section,
    rows.filter((row) => sectionOf(row) === section),
  );

  if (!choices.length) return null;

  const ids = choices.map((row) => row.id);
  const heading = section === 'premium' ? copy.samples : copy.free;
  const selecting = order.selected && ids.includes(order.selected);
  function name(row: WheelRow) {
    if (row.composition && row.name) return row.name;

    return isPremium(row.style) ? premiumName(row.style, t) : (stockName(row, t) ?? row.id);
  }
  function move(id: string, next: readonly string[]) {
    const moved = choices.find((row) => row.id === id);

    if (!moved) return;

    const updated = next.map((key) => choices[ids.indexOf(key)]);
    const { position } = visibleRank(updated, id);
    void order.save(
      { section, before: ids, order: next },
      id,
      name(moved) + ' · ' + (position ?? copy.off),
    );
  }
  function entry(row: WheelRow) {
    const title = name(row);
    const { rank, position } = visibleRank(choices, row.id);
    const handle = (
      <ReorderHandle
        id={row.id}
        ids={ids}
        rank={rank}
        label={copy.move + ' · ' + title + ' · ' + (position ?? copy.off)}
        hint={copy.alternative}
        selected={order.selected}
        onSelect={order.select}
        onMove={move}
        locked={order.locked}
      />
    );
    return (
      <AvailabilityRow
        key={row.id}
        item={row}
        title={title}
        handle={handle}
        locked={order.locked}
        onChange={onChange}
      />
    );
  }
  const entries = choices.map(entry);
  return (
    <section className={s.group} aria-label={heading}>
      <div className={s.heading}>
        <Heading level={embedded ? 3 : 2}>{heading}</Heading>
        {selecting && (
          <span className={s.note} aria-live="polite">
            {copy.picked}
          </span>
        )}
      </div>
      <ol className={s.items}>{entries}</ol>
    </section>
  );
}

export function WheelAvailability({
  rows,
  back,
  embedded,
  error,
  onChange,
  onReorder,
  onRefresh,
  conflict,
}: Props) {
  const { i18n } = useTranslation();
  const copy = labels[languageFor(i18n.language).key];
  const available = rows.filter(supported);
  const count = available.filter((row) => row.enabled).length;
  const { page, ...order } = useWheelOrder(onReorder, onRefresh);
  const { status, description } = order;
  function change(id: string, action: WheelAction) {
    if (order.locked) return;

    order.reset();
    onChange(id, action);
  }
  const refresh = () => onRefresh(false);
  const Container = embedded ? 'section' : 'main';
  const group = { embedded, order, rows: available, onChange: change };
  const failed = status === 'rejected' || status === 'unknown' || status === 'conflict';
  const notice =
    status === 'pending' || status === 'saved' ? description + ' · ' + copy[status] : copy.live;
  return (
    <Container data-embedded={embedded} className={s.page} ref={page}>
      <div className={s.content}>
        {!embedded && (
          <div className={s.trail}>
            <Icon glyph="Leaf" />
            <span>{publicIdentity.displayName}</span>
            <span aria-hidden="true">/</span>
            {back ? <Link href={back}>{copy.admin}</Link> : copy.admin}
          </div>
        )}
        <header className={s.header}>
          <Heading level={embedded ? 2 : 1}>{copy.title}</Heading>
          <span className={s.counter} role="status">
            {copy.visible}{' '}
            <strong>
              {count} / {available.length}
            </strong>
          </span>
        </header>
        <p className={s.help}>{copy.help}</p>
        {error && <p role="alert">{copy.error}</p>}
        {conflict && !status && <p role="alert">{copy.conflict}</p>}
        {failed && (
          <div role="alert" className={s.error}>
            {copy[status]}{' '}
            <Button variant="quiet" onClick={refresh}>
              {copy.refresh}
            </Button>
          </div>
        )}
        <Group section="free" {...group} />
        <Group section="premium" {...group} />
        <div className={s.feedback} aria-live="polite">
          {failed ? null : notice}
        </div>
      </div>
    </Container>
  );
}
