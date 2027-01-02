import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { GrantsTable } from '@/features/memberships';

const meta = {
  title: 'Pages/Membership grants',
  component: GrantsTable,
  args: {
    caption: 'Membership grants',
    headings: ['Member', 'Plan', 'Access until', 'Status', 'Actions'],
    rows: [
      {
        id: 'a',
        member: 'Alex Novak',
        plan: 'Tea Lover',
        until: 'Lifetime',
        status: 'Active',
        canRevoke: true,
      },
      {
        id: 'b',
        member: 'Олена Коваль',
        plan: 'Tea Master',
        until: '30 June 2027',
        status: 'Active',
        canRevoke: true,
      },
      {
        id: 'c',
        member: 'Tomáš Nový',
        plan: 'Tea Lover',
        until: '15 Dec 2026',
        status: 'Expired',
        canRevoke: false,
      },
    ],
    revokeLabel: 'Revoke',
    emptyLabel: 'No matching members',
    revoke: () => {},
  },
} satisfies Meta<typeof GrantsTable>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Records: Story = {};
export const Empty: Story = { args: { rows: [] } };
export const Phone: Story = {
  globals: { locale: 'ua', viewport: { value: 'phone' } },
  args: {
    caption: 'Наданий доступ',
    headings: ['Учасник', 'План', 'Доступ до', 'Стан', 'Дії'],
    revokeLabel: 'Відкликати',
    emptyLabel: 'Учасників не знайдено',
  },
};
