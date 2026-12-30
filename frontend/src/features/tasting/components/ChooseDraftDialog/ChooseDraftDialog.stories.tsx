import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { expect, fn, within } from 'storybook/test';

import { Button } from '@/design-system';
import {
  ChooseDraftDialog,
  type DraftChoice,
} from '@/features/tasting/components/ChooseDraftDialog/ChooseDraftDialog';

const records: DraftChoice[] = [
  { id: 'account', started: '2026-12-29T12:15:00.000Z', picks: { lemon: [1], honey: [2] } },
  { id: 'guest', started: '2026-12-30T09:05:00.000Z', picks: { raspberry: [1] } },
];

const keep = fn();

function Fixture() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const showChoices = () => setOpen(true);

  return (
    <>
      <Button onClick={showChoices}>{t('ui.resume')}</Button>
      {open && <ChooseDraftDialog records={records} onKeep={keep} />}
    </>
  );
}

const meta = {
  title: 'Pages/Live tasting/Choose draft',
  component: Fixture,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button'));
    const dialog = await within(canvasElement.ownerDocument.body).findByRole('dialog');
    await expect(dialog).toHaveAccessibleName(within(dialog).getByRole('heading').innerText);
    await userEvent.keyboard('{Escape}');
    const choices = within(dialog).getAllByRole('button');
    await expect(choices).toHaveLength(2);
    await userEvent.tab();
    await expect(choices[0]).toHaveFocus();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await expect(keep).toHaveBeenCalledWith(records[1]);
  },
} satisfies Meta<typeof Fixture>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {};
export const UkrainianPhone: Story = {
  globals: { locale: 'ua', viewport: { value: 'phone' } },
};
