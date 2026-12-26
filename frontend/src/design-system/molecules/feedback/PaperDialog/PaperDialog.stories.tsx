import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, waitFor, within } from 'storybook/test';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Landscape, PaperDialog } from '@/design-system';

function Example() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const openDialog = () => setOpen(true);

  const closeDialog = () => setOpen(false);

  return (
    <>
      <Button onClick={openDialog}>{t('navbar.signin')}</Button>
      <PaperDialog
        open={open}
        title={t('navbar.signin')}
        description={t('ui.shortLocal')}
        onClose={closeDialog}
        closeLabel={t('ui.close')}
        decoration={<Landscape scene="plum" />}
      >
        <Button onClick={closeDialog}>{t('ui.cancel')}</Button>
      </PaperDialog>
    </>
  );
}

const meta = {
  title: 'Organisms/Paper dialog',
  component: Example,
} satisfies Meta<typeof Example>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Plum: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: /^(Sign in|Увійти|Přihlásit se)$/ });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const body = within(canvasElement.ownerDocument.body);
    const dialog = await body.findByRole('dialog', {
      name: /^(Sign in|Увійти|Přihlásit se)$/,
    });
    const close = within(dialog).getByRole('button', { name: /Close|Закрити|Zavřít/ });
    await expect(close).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(
      within(dialog).getByRole('button', { name: /Cancel|Скасувати|Zrušit/ }),
    ).toHaveFocus();
    await userEvent.tab();
    await expect(close).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(async () => await expect(dialog).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
  },
};

export const UkrainianPhone: Story = {
  ...Plum,
  globals: { locale: 'ua', viewport: { value: 'phone' } },
};
