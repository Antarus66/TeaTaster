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
  await expect(columnControls(dialog)).toHaveLength(5);
};

function columnControls(dialog: HTMLElement) {
  const [header] = within(dialog).getAllByRole('rowgroup');
  return within(header).getAllByRole('checkbox');
}

export const Editing: Story = { play: openEditor };

export const ColumnSelection: Story = {
  args: { draft: { ...draft, current: 1 } },
  play: async (context) => {
    await openEditor(context);
    const dialog = within(context.canvasElement.ownerDocument.body).getByRole('dialog');
    const [first, second] = columnControls(dialog);
    within(dialog)
      .getByRole('checkbox', { name: /^(Jasmine|Жасмин|Jasmín) 2$/ })
      .click();
    await expect(second).toBePartiallyChecked();
    first.focus();
    first.click();
    await expect(first).toBeChecked();
    await expect(first).toHaveFocus();
    await expect(second).toBePartiallyChecked();
  },
};

export const Resume: Story = {
  args: {
    draft: {
      ...draft,
      picks: { 'light-honey': [1, 3], lemon: [], rose: [] },
      intensities: { 1: { 'light-honey': 3 } },
    },
  },
  play: async (context) => {
    await openEditor(context);
    const dialog = within(context.canvasElement.ownerDocument.body).getByRole('dialog');
    const [first] = columnControls(dialog);
    await expect(within(dialog).getAllByRole('rowheader')).toHaveLength(2);
    await expect(first).not.toBePartiallyChecked();
    within(dialog)
      .getByRole('checkbox', { name: /^(Lemon|Лимон|Citron) 1$/ })
      .click();
    await expect(first).toBePartiallyChecked();
  },
};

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
    const editor = within(context.canvasElement.ownerDocument.body).getByRole('dialog');
    await expect(columnControls(editor)[0]).toBePartiallyChecked();
  },
};

export const FirstEnable: Story = {
  args: { draft: { ...draft, tracking: false, picks: { lemon: [], rose: [] } } },
  play: async (context) => {
    await openEditor(context);
    const dialog = within(context.canvasElement.ownerDocument.body).getByRole('dialog');

    for (const header of columnControls(dialog)) {
      await expect(header).not.toBeChecked();
      await expect(header).not.toBePartiallyChecked();
    }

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
    await expect(within(dialog).queryByRole('table')).not.toBeInTheDocument();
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
  play: async (context) => {
    await openEditor(context);
    const dialog = within(context.canvasElement.ownerDocument.body).getByRole('dialog');
    const [first] = columnControls(dialog);
    first.click();
    await expect(first).toBeChecked();
  },
};
