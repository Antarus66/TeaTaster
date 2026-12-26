import { expect, userEvent } from 'storybook/test';
import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useTranslation } from 'react-i18next';

import { ActionRow, Button, CheckboxCell, IconButton, InfusionRanges, Text } from '@/design-system';

const meta = { title: 'Molecules/Assignment controls' } satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function Cells() {
  const { t } = useTranslation();
  const [removed, setRemoved] = useState(false);
  const label = t('aromas.lemon');
  const removeLabel = t('ui.removeFromInfusions', { label });

  const restoreAroma = () => setRemoved(false);

  const removeAroma = () => setRemoved(true);

  return removed ? (
    <Button onClick={restoreAroma}>{t('ui.restore')}</Button>
  ) : (
    <ActionRow>
      <Text>{label}</Text>
      <CheckboxCell aria-label={label + ' 1'} defaultChecked />
      <CheckboxCell aria-label={label + ' 2'} />
      <CheckboxCell aria-label={label + ' 3'} disabled />
      <IconButton compact glyph="Trash2" aria-label={removeLabel} onClick={removeAroma} />
      <IconButton compact glyph="Trash2" aria-label={removeLabel} disabled />
    </ActionRow>
  );
}

function Ranges() {
  const { t } = useTranslation();
  const [start, setStart] = useState(0);

  return (
    <InfusionRanges
      start={start}
      onChange={setStart}
      label={t('ui.infusionRanges')}
      occupied={[true, false, false, true]}
      occupiedLabel={t('ui.rangeHasPicks')}
    />
  );
}

export const CellsAndRemoval: Story = { render: () => <Cells /> };

export const RangeButtons: Story = {
  render: () => <Ranges />,
  play: async ({ canvas }) => {
    const first = canvas.getByRole('button', { name: '1–5' });
    const last = canvas.getByRole('button', { name: '16–20' });
    await userEvent.click(last);
    await expect(last).toHaveAttribute('aria-pressed', 'true');
    first.focus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('button', { pressed: true })).toBe(first);
  },
};
