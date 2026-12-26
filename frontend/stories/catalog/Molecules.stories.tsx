import type { Meta } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { tokens } from '@/design-system/tokens';
import * as D from '@/design-system';
import { intensityLabel, strengthLabels } from '@/design-system/labels/intensity';

import schema from '#aroma-schema';

const meta = { title: 'Molecules' } satisfies Meta;

export default meta;

export function IntensitySlider() {
  const { t } = useTranslation();
  const [value, set] = useState<D.Intensity>();
  const label = t('aromas.lemon');
  const color = schema.children[0].color ?? tokens.color.field;

  const ignoreCancel = () => {};

  return (
    <div style={{ display: 'grid', gap: 'var(--tt-space-16)' }}>
      <D.IntensitySlider
        label={t('ui.intensityFor', { aroma: label })}
        labels={strengthLabels(t)}
        value={value}
        onChange={set}
        onCancel={ignoreCancel}
      />
      <D.ChipList>
        <D.FlavorChip
          variant="review"
          color={color}
          label={label}
          intensity={intensityLabel(t, value)}
        />
      </D.ChipList>
    </div>
  );
}

export function AromaStrengths() {
  const { t } = useTranslation();
  const [hidden, hide] = useState<number[]>([]);

  const chips = ([1, 2, 3, 4, 5, undefined] as const).map((value, i) => {
    const label = t(i === 3 ? 'aromas.roasted-sesame-seeds' : 'aromas.rose');
    const color = schema.children[i].color ?? tokens.color.field;

    if (hidden.includes(i)) return null;

    const removeChip = () => hide([...hidden, i]);

    return (
      <D.FlavorChip
        key={i}
        variant="live"
        id={String(i)}
        infusion={i + 1}
        color={color}
        label={label}
        intensity={intensityLabel(t, value)}
        removeLabel={t('ui.remove', {
          label: label + ' · ' + t('ui.infusion', { number: i + 1 }),
        })}
        onRemove={removeChip}
      />
    );
  });

  const restoreChips = () => hide([]);

  return (
    <D.ChipList style={{ maxWidth: 'var(--tt-size-panel)' }}>
      {chips}
      {!!hidden.length && <D.Button onClick={restoreChips}>{t('ui.restore')}</D.Button>}
    </D.ChipList>
  );
}

export function FormField() {
  const { t } = useTranslation();

  return (
    <D.ActionRow>
      <D.FormField label={t('ui.teaName')}>
        <D.Input defaultValue="Tie Guan Yin" />
      </D.FormField>
      <D.FormField label={t('ui.temperature')} error={t('ui.invalidMeasurement')}>
        <D.Input defaultValue="-1" />
      </D.FormField>
      <D.FormField label={t('ui.notes')}>
        <D.Textarea disabled />
      </D.FormField>
    </D.ActionRow>
  );
}

export function Rating() {
  const { t } = useTranslation();
  const [rating, setRating] = useState<number | null>(3);

  return (
    <D.ActionRow>
      <D.Rating
        label={t('ui.rating')}
        value={rating}
        onChange={setRating}
        unratedLabel={t('ui.unrated')}
      />
      <D.Rating readOnly spaced label={t('ui.rating')} value={4} />
      <D.Rating label={t('ui.rating')} value={5} />
      <D.Rating label={t('ui.rating')} value={null} unratedLabel={t('ui.unrated')} />
    </D.ActionRow>
  );
}

export function NumberStepper() {
  const { t } = useTranslation();
  const [value, set] = useState(1);

  return (
    <D.NumberStepper
      value={value}
      onChange={set}
      previousLabel={t('ui.prevInfusion')}
      nextLabel={t('ui.nextInfusion')}
      label={t('ui.number')}
    />
  );
}

export function FlavorChip() {
  const { t } = useTranslation();
  const [shown, set] = useState(true);
  const label = t('aromas.berries');
  const color = schema.children[0].color;

  const hideChip = () => set(false);

  const showChip = () => set(true);

  return (
    <D.ChipList>
      {shown ? (
        <D.FlavorChip
          label={label}
          color={color ?? tokens.color.field}
          variant="live"
          id="berries"
          onRemove={hideChip}
          removeLabel={t('ui.remove', { label })}
        />
      ) : (
        <D.Button onClick={showChip}>{t('ui.restore')}</D.Button>
      )}
      <D.FlavorChip label={label} color={color ?? tokens.color.field} variant="review" />
      <D.FlavorChip label={label} color={color ?? tokens.color.field} variant="history" />
    </D.ChipList>
  );
}

export function WrappedFlavorChip() {
  const { t } = useTranslation();
  const [shown, set] = useState(true);
  const label = t('aromas.roasted-sesame-seeds');
  const family = schema.children.find((node) =>
    node.children.some((item) => item.name === 'roasted-sesame-seeds'),
  );

  const hideChip = () => set(false);

  const showChip = () => set(true);

  return (
    <D.ChipList style={{ width: '10em' }}>
      {shown ? (
        <D.FlavorChip
          variant="live"
          id="roasted-sesame-seeds"
          label={label}
          color={family?.color ?? tokens.color.field}
          removeLabel={t('ui.remove', { label })}
          onRemove={hideChip}
        />
      ) : (
        <D.Button onClick={showChip}>{t('ui.restore')}</D.Button>
      )}
    </D.ChipList>
  );
}

export function FilterChip() {
  const { t } = useTranslation();
  const [shown, set] = useState(true);

  const hideChip = () => set(false);

  const showChip = () => set(true);

  return shown ? (
    <D.FilterChip
      criterion={t('ui.type')}
      value="Oolong"
      removeLabel={t('ui.remove', { label: t('ui.type') + ' · Oolong' })}
      onRemove={hideChip}
    />
  ) : (
    <D.Button onClick={showChip}>{t('ui.restore')}</D.Button>
  );
}

export function ChipList() {
  const { t } = useTranslation();

  const chips = schema.children
    .slice(0, 5)
    .map(({ name, color }) => (
      <D.FlavorChip
        key={name}
        label={t('aromas.' + name)}
        color={color ?? tokens.color.field}
        variant="history"
      />
    ));

  return <D.ChipList>{chips}</D.ChipList>;
}

export function InfusionSelector() {
  const { t } = useTranslation();
  const [current, set] = useState(2);

  return (
    <D.InfusionSelector
      numbers={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}
      label={t('ui.number')}
      current={current}
      onChange={set}
    />
  );
}

export function InfusionGroup() {
  const { t } = useTranslation();

  return (
    <D.InfusionGroup heading={t('ui.infusion', { number: 2 })} current>
      <FlavorChip />
    </D.InfusionGroup>
  );
}

function useMeasurements() {
  const { t } = useTranslation();
  const [values, set] = useState<Record<string, string>>({
    temperature: '85',
    weight: '5',
    volume: '100',
    seconds: '25',
  });

  const fields = Object.entries(values).map(([key, value], i) => ({
    key,
    value,
    label: t('ui.' + key),
    unit: ['°C', 'g', 'ml', 's'][i],
  }));

  return { fields, onChange: (key: string, value: string) => set({ ...values, [key]: value }) };
}

export function BrewingFields() {
  const { t } = useTranslation();
  return <D.BrewingFields title={t('ui.brewing')} {...useMeasurements()} />;
}

export function BrewingSummary() {
  const { t } = useTranslation();
  const { fields } = useMeasurements();

  return (
    <>
      <D.BrewingSummary fields={fields} empty="—" />
      <D.BrewingSummary fields={[]} empty={t('ui.unavailable')} />
    </>
  );
}

export function EmptyState() {
  const { t } = useTranslation();
  return <D.EmptyState title={t('ui.noResults')} actions={<D.Button>{t('ui.clear')}</D.Button>} />;
}

export function Alert() {
  const { t } = useTranslation();
  return <D.Alert>{t('ui.fetchError')}</D.Alert>;
}

export function CompactEntry() {
  const { t } = useTranslation();
  const [value, change] = useState<number | null>(4);
  const { fields, onChange } = useMeasurements();

  const unitlessFields = fields.map((field) => ({ ...field, unit: '' }));

  return (
    <D.Panel style={{ maxWidth: tokens.size.panel }}>
      <D.FormField
        label={t('ui.tea')}
        action={<D.Button variant="quiet">{t('ui.newTea')}</D.Button>}
        error={t('ui.chooseTea')}
      >
        <D.Select density="compact" autoFocus>
          <option>{t('ui.selectTea')}</option>
          <option>Spring Mist · Oolong · Cloud Ridge · 2026</option>
        </D.Select>
      </D.FormField>
      <D.Rating density="compact" label={t('ui.rating')} value={value} onChange={change} />
      <D.BrewingFields inline title={t('ui.brewing')} fields={unitlessFields} onChange={onChange} />
    </D.Panel>
  );
}
