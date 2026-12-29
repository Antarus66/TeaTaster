import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { expect, within } from 'storybook/test';

import { Button } from '@/design-system';
import { ContinueTastingDialog } from '@/features/tasting/components/ContinueTastingDialog/ContinueTastingDialog';

function Fixture() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const start = () => setOpen(true);
  const close = () => setOpen(false);

  return (
    <>
      <Button variant="primary" onClick={start}>
        {t('degustation.start-degustation')}
      </Button>
      <ContinueTastingDialog open={open} onClose={close} onResume={close} onDiscard={close} />
    </>
  );
}

const meta = {
  title: 'Pages/Live tasting/Continue tasting',
  component: Fixture,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button'));
    const dialog = await within(canvasElement.ownerDocument.body).findByRole('dialog');
    await expect(dialog).toHaveAccessibleName(within(dialog).getByRole('heading').innerText);
    await expect(
      within(dialog).getByRole('button', { name: /Close|Закрити|Zavřít/ }),
    ).toHaveFocus();
  },
} satisfies Meta<typeof Fixture>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {};
export const UkrainianPhone: Story = {
  globals: { locale: 'ua', viewport: { value: 'phone' } },
};
