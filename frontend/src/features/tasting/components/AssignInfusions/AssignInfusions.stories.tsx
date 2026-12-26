import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, within } from 'storybook/test';

import { AromaTree } from '@/shared/models/wheel';

import { liveDraft, LiveFixture } from '@stories/tasting/LiveFixture';

const draft = {
  ...liveDraft,
  tracking: false,
  picks: Object.fromEntries(
    ['jasmine', 'lemon', 'light-honey', 'raspberry', 'rose', 'salted-caramel'].map((id) => [
      id,
      [],
    ]),
  ),
};

const meta = {
  title: 'Pages/Live tasting/Assign infusions',
  component: LiveFixture,
  parameters: {
    layout: 'fullscreen',
    nextjs: { router: { pathname: '/new-degustation' } },
  },
  args: { draft },
} satisfies Meta<typeof LiveFixture>;

export default meta;
type Story = StoryObj<typeof meta>;

const openEditor: Story['play'] = async ({ canvas, canvasElement }) => {
  const edit = await canvas.findByRole('checkbox', {
    name: /Track infusions|Відстежувати|Sledovat nálevy/,
  });
  edit.focus();
  edit.click();
  const dialog = await within(canvasElement.ownerDocument.body).findByRole('dialog');
  await within(dialog).findByRole('button', { name: '1–5', pressed: true });
};

export const Editing: Story = { play: openEditor };

export const Partial: Story = {
  args: {
    draft: {
      ...draft,
      picks: { jasmine: [], lemon: [], 'light-honey': [], raspberry: [], rose: [] },
    },
  },
  play: async (context) => {
    await openEditor(context);
    const dialog = within(within(context.canvasElement.ownerDocument.body).getByRole('dialog'));

    for (const name of [
      /^(Jasmine|Жасмин|Jasmín) [12]$/,
      /^(Light honey|Світлий мед|Světlý med) [23]$/,
      /^(Raspberry|Малина|Malina) 3$/,
    ]) {
      for (const box of dialog.getAllByRole('checkbox', { name })) {
        box.click();
      }
    }

    dialog.getByRole('button', { name: '16–20' }).click();
    (await dialog.findByRole('checkbox', { name: /^(Raspberry|Малина|Malina) 17$/ })).click();
    dialog.getByRole('button', { name: '1–5' }).click();
    await dialog.findByRole('button', { name: '1–5', pressed: true });
  },
};

export const FirstEnable: Story = {
  args: { draft: { ...draft, tracking: false, picks: { lemon: [], rose: [] } } },
  play: async ({ canvas, canvasElement }) => {
    (
      await canvas.findByRole('checkbox', { name: /Track infusions|Відстежувати|Sledovat nálevy/ })
    ).click();
    const dialog = await within(canvasElement.ownerDocument.body).findByRole('dialog');
    await expect(
      within(dialog).getByRole('button', { name: /Confirm|Підтвердити|Potvrdit/ }),
    ).toBeDisabled();
  },
};

export const Empty: Story = {
  args: { draft: { ...draft, picks: { lemon: [] } } },
  play: async (context) => {
    await openEditor(context);
    const dialog = within(context.canvasElement.ownerDocument.body).getByRole('dialog');
    within(dialog)
      .getByRole('button', {
        name: /Remove Lemon|Прибрати «Лимон»|Odebrat ze všech nálevů položku „Citron“/,
      })
      .click();
    await within(dialog).findByRole('status');
  },
};

const leaves = new AromaTree(liveDraft.wheel.root).leaves();

export const Crowded: Story = {
  args: {
    draft: {
      ...draft,
      picks: Object.fromEntries(leaves.map(({ id }) => [id, []])),
    },
  },
  play: openEditor,
};
