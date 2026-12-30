import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useTranslation } from 'react-i18next';
import { expect } from 'storybook/test';

import { Landscape, Spread } from '@/design-system';

const meta = {
  title: 'Templates/Spread',
  component: Spread,
  parameters: { layout: 'fullscreen' },
  render: function Example({ title, subtitle, description, ...props }) {
    const { t } = useTranslation();
    return (
      <Spread
        {...props}
        title={t(title)}
        subtitle={subtitle && t(subtitle)}
        description={description && t(description)}
      />
    );
  },
  args: {
    title: 'memberAccount.title',
    children: <Landscape scene="terraces" feathered />,
  },
} satisfies Meta<typeof Spread>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Minimal: Story = {};
export const Introduction: Story = {
  args: {
    title: 'registration.title',
    subtitle: 'notices.terms',
    description: 'registration.required',
  },
  play: async ({ canvas, canvasElement }) => {
    const title = canvas.getByRole('heading', { level: 1 });
    const art = canvasElement.querySelector('[data-landscape]');
    await expect(title).toBeVisible();
    await expect(title).toHaveAttribute('tabindex', '-1');
    await expect(art).toHaveAttribute('aria-hidden', 'true');
    await expect(art).toHaveStyle({ pointerEvents: 'none' });
  },
};

export const UkrainianPhone: Story = {
  ...Introduction,
  globals: { locale: 'ua', viewport: { value: 'phone' } },
};

export const SettingsTitle: Story = {
  args: { title: 'settings.title', subtitle: 'settings.device', compactTitle: true },
  globals: { locale: 'ua', viewport: { value: 'phone' } },
  play: async ({ canvas }) => {
    await document.fonts.ready;
    const title = canvas.getByRole('heading', { level: 1 });
    await expect(title).toHaveStyle({ whiteSpace: 'nowrap' });
    await expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth);
  },
};
