import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { LegalLinks, LegalFooter, NoticeBody } from '@/design-system';
import { notice } from '@/shared/models/notices';

const meta = { title: 'Templates/Legal', component: LegalLinks } satisfies Meta<typeof LegalLinks>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Links: Story = {};
export const Ukrainian: Story = { globals: { locale: 'ua' } };
export const Czech: Story = { globals: { locale: 'cs' } };
export const Drawer: Story = {
  args: { layout: 'drawer' },
  render: (args) => (
    <div style={{ maxWidth: 264 }}>
      <LegalLinks {...args} />
    </div>
  ),
};
export const Panel: Story = {
  args: { layout: 'panel', version: '1.0.0' },
  render: (args) => (
    <div style={{ maxWidth: 464 }}>
      <LegalLinks {...args} />
    </div>
  ),
};
export const PanelPhone: Story = {
  ...Panel,
  globals: { locale: 'ua', viewport: { value: 'phone' } },
};
export const Footer: Story = { render: () => <LegalFooter /> };
export const Shared: Story = { render: () => <LegalFooter shared /> };
export const Attribution: Story = { render: () => <LegalFooter attributionOnly /> };
export const Document: Story = { render: () => <NoticeBody entry={notice('privacy', 'en')} /> };
export const Missing: Story = { render: () => <NoticeBody /> };
