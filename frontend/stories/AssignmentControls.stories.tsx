import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useTranslation } from 'react-i18next';
import {
  ActionRow,
  Button,
  CheckboxCell,
  IconButton,
  InfusionRanges,
  Text,
} from '../design-system';

const meta = { title: 'Molecules/Assignment controls' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Cells() {
  const { t, i18n } = useTranslation();
  const [removed, setRemoved] = useState(false);
  const label = t('aromas.lemon');
  const removeLabel =
    i18n.language === 'ua'
      ? `Прибрати «${label}» з усіх настоїв`
      : `Remove ${label} from all infusions`;
  return removed ? (
    <Button onClick={() => setRemoved(false)}>{t('ui.restore')}</Button>
  ) : (
    <ActionRow>
      <Text>{label}</Text>
      <CheckboxCell aria-label={label + ' 1'} defaultChecked />
      <CheckboxCell aria-label={label + ' 2'} />
      <CheckboxCell aria-label={label + ' 3'} disabled />
      <IconButton
        compact
        glyph="Trash2"
        aria-label={removeLabel}
        onClick={() => setRemoved(true)}
      />
      <IconButton compact glyph="Trash2" aria-label={removeLabel} disabled />
    </ActionRow>
  );
}

function Ranges() {
  const { i18n } = useTranslation();
  const ua = i18n.language === 'ua';
  const [start, setStart] = useState(0);
  return (
    <InfusionRanges
      start={start}
      onChange={setStart}
      label={ua ? 'Настої' : 'Infusions'}
      occupied={[true, false, false, true]}
      occupiedLabel={ua ? 'Є вибір' : 'Has picks'}
    />
  );
}

export const CellsAndRemoval: Story = { render: () => <Cells /> };
export const RangeButtons: Story = { render: () => <Ranges /> };
