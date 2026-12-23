import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, within } from 'storybook/test';
import { AromaTree } from '../models/aroma/AromaTree';
import { liveDraft, LiveFixture } from './LiveFixture';

const draft = {
  ...liveDraft,
  picks: {
    jasmine: [1, 2],
    lemon: [1, 2, 4],
    'light-honey': [2, 3],
    raspberry: [3, 4],
    rose: [1],
    'salted-caramel': [4, 5],
  },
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
  const edit = await canvas.findByRole('button', { name: /Edit infusions|Редагувати/ });
  edit.focus();
  edit.click();
  const dialog = await within(canvasElement.ownerDocument.body).findByRole('dialog');
  await within(dialog).findByRole('button', { name: '1–5', pressed: true });
};

export const Editing: Story = { play: openEditor };

export const FirstEnable: Story = {
  args: { draft: { ...draft, tracking: false, picks: { lemon: [], rose: [] } } },
  play: async ({ canvas, canvasElement }) => {
    (await canvas.findByRole('checkbox', { name: /Track infusions|Відстежувати/ })).click();
    const dialog = await within(canvasElement.ownerDocument.body).findByRole('dialog');
    await expect(
      within(dialog).getByRole('button', { name: /Confirm|Підтвердити/ }),
    ).toBeDisabled();
  },
};

export const Empty: Story = {
  args: { draft: { ...draft, picks: { lemon: [2, 17] } } },
  play: async (context) => {
    await openEditor(context);
    const dialog = within(context.canvasElement.ownerDocument.body).getByRole('dialog');
    within(dialog)
      .getByRole('button', { name: /Remove Lemon|Прибрати «Лимон»/ })
      .click();
    await within(dialog).findByRole('status');
  },
};

const leaves = new AromaTree(liveDraft.wheel.root).leaves();
export const Crowded: Story = {
  args: {
    draft: {
      ...draft,
      picks: Object.fromEntries(leaves.map(({ id }, index) => [id, [1 + (index % 20)]])),
    },
  },
  play: openEditor,
};
