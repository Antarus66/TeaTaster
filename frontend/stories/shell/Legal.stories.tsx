import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { LegalLinks, LegalFooter, NoticeBody } from '@/design-system';
import { notice } from '@/shared/models/notices';

const meta = { title: 'Templates/Legal', component: LegalLinks } satisfies Meta<typeof LegalLinks>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Links: Story = {};
export const Ukrainian: Story = { globals: { locale: 'ua' } };
export const Czech: Story = { globals: { locale: 'cs' } };
export const Footer: Story = { render: () => <LegalFooter /> };
export const Shared: Story = { render: () => <LegalFooter shared /> };
export const Document: Story = { render: () => <NoticeBody entry={notice('privacy', 'en')} /> };
export const Missing: Story = { render: () => <NoticeBody /> };
