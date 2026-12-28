import { useTranslation } from 'react-i18next';
import { Button, Heading, Icon, Link } from '@/design-system';
import { publicIdentity } from '@/shared/constants';
import { familyDrawing, isPremiumEdition, resolveDrawing } from '@/shared/models/wheel';
import { languageFor } from '@/shared/i18n/format';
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

export type WheelRow = Readonly<{
  id: string;
  style: TastingStyle;
  key?: string;
  name?: string;
  artwork_version?: number;
  primary: boolean;
  enabled: boolean;
}>;
export type WheelAction = 'enable' | 'disable' | 'default';
type Props = {
  rows: readonly WheelRow[];
  back?: string;
  error?: boolean;
  onChange: (choice: string, action: WheelAction) => void;
};

function AvailabilityRow({ item, onChange }: { item: WheelRow; onChange: Props['onChange'] }) {
  const { t, i18n } = useTranslation();
  const copy = labels[languageFor(i18n.language).key];
  const { style, id, primary, enabled } = item;
  const preview = isPremium(style);
  const title = preview ? premiumName(style, t) : stockName(item, t);
  const change = () => onChange(id, enabled ? 'disable' : 'enable');
  const makeDefault = () => onChange(id, 'default');

  return (
    <li className={s.item} data-id={id} data-on={enabled}>
      <span className={s.art} aria-hidden="true" inert>
        <WheelPreview
          wheel={preview ? style : previewDrawing[style]}
          face={familyDrawing(item)}
          open={false}
          phone
        />
      </span>
      <div className={s.title}>
        <strong>{title}</strong>
        {preview && <span className={s.note}>{copy.previewOnly}</span>}
      </div>
      <div className={s.default}>
        {primary && (
          <span className={s.tag}>
            <Icon glyph="Lock" />
            {copy.current}
          </span>
        )}
        {!primary && !preview && !isPremiumEdition(item.key) && enabled && (
          <Button
            variant="quiet"
            className={s.make}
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
        disabled={primary}
        onClick={change}
      >
        {enabled ? copy.on : copy.off}
        <span aria-hidden="true" />
      </Button>
    </li>
  );
}

export function WheelAvailability({ rows, back, error, onChange }: Props) {
  const { i18n } = useTranslation();
  const copy = labels[languageFor(i18n.language).key];
  const supported = rows.filter((row) => {
    if (row.key === 'cloudy-mountains' || row.style === 'cloudy-mountains') {
      return resolveDrawing(row) === 'cloudy-mountains';
    }

    return true;
  });
  const count = supported.filter((row) => row.enabled).length;
  function entry(row: WheelRow) {
    return <AvailabilityRow key={row.id} item={row} onChange={onChange} />;
  }

  function group(preview: boolean, heading: string, note: string) {
    const choices = supported.filter(
      (row) => (isPremium(row.style) || isPremiumEdition(row.key)) === preview,
    );

    if (!choices.length) return null;

    return (
      <section className={s.group}>
        <div className={s.heading}>
          <Heading level={2}>{heading}</Heading>
          <span className={s.note}>{note}</span>
        </div>
        <ul className={s.items}>{choices.map(entry)}</ul>
      </section>
    );
  }

  return (
    <main className={s.page}>
      <div className={s.content}>
        <div className={s.trail}>
          <Icon glyph="Leaf" />
          <span>{publicIdentity.displayName}</span>
          <span aria-hidden="true">/</span>
          {back ? <Link href={back}>{copy.admin}</Link> : copy.admin}
        </div>
        <header className={s.header}>
          <Heading level={1}>{copy.title}</Heading>
          <span className={s.counter} role="status">
            {copy.visible}{' '}
            <strong>
              {count} / {supported.length}
            </strong>
          </span>
        </header>
        <p className={s.help}>{copy.help}</p>
        {error && <p role="alert">{copy.error}</p>}
        {group(false, copy.free, copy.defaultHelp)}
        {group(true, copy.samples, copy.sampleHelp)}
        <div className={s.feedback}>{copy.live}</div>
      </div>
    </main>
  );
}
