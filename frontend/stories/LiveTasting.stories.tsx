import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, waitFor } from 'storybook/test';
import { submission } from '../components/Metadata';
import { liveDraft, LiveFixture } from './LiveFixture';

const meta = {
  title: 'Pages/Live tasting',
  component: LiveFixture,
  parameters: {
    layout: 'fullscreen',
    nextjs: { router: { pathname: '/new-degustation' } },
  },
  globals: { viewport: { value: 'phone' } },
  args: { draft: liveDraft },
} satisfies Meta<typeof LiveFixture>;
export default meta;
type Story = StoryObj<typeof meta>;
export const English: Story = { globals: { locale: 'en' } };
export const Ukrainian: Story = { globals: { locale: 'ua' } };
export const Expanded: Story = { args: { expanded: true } };
export const Guest: Story = {
  args: {
    draft: { ...liveDraft, owner: 'guest', tea: undefined, rating: undefined },
  },
};
export const Pending: Story = {
  args: { draft: { ...liveDraft, pending: submission(liveDraft) } },
};
export const DesktopValidation: Story = {
  globals: { locale: 'ua', viewport: { value: 'desktop' } },
  args: { draft: { ...liveDraft, tea: undefined } },
  play: async ({ canvas }) => {
    (await canvas.findByRole('button', { name: /Зберегти дегустацію/ })).click();
    await canvas.findByRole('alert');
  },
};

export const CurvedLabels: Story = {
  globals: { viewport: { value: 'desktop' } },
  play: async ({ canvasElement }) => {
    await waitFor(async () => {
      const captions = (size: number) =>
        canvasElement.querySelectorAll(`[data-category] text[font-size="${size}"] textPath`);
      await expect(captions(28)).toHaveLength(14);
      await expect(captions(18)).toHaveLength(12);
      await expect(
        canvasElement.querySelectorAll('[data-category] text[font-weight="400"] textPath'),
      ).toHaveLength(26);
      await expect(canvasElement.querySelectorAll('[data-ring="taste"] textPath')).toHaveLength(10);
      await expect(
        canvasElement.querySelectorAll('[data-ring="outer"] text, [data-ring="character"] text'),
      ).toHaveLength(132);
      await expect(
        canvasElement.querySelectorAll(
          '[data-ring="outer"] textPath, [data-ring="character"] textPath',
        ),
      ).toHaveLength(0);
    });
  },
};
