import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { CurrentMembership } from '@/features/memberships';

const meta = {
  title: 'Pages/Current membership',
  component: CurrentMembership,
  args: {
    value: {
      key: 'lover',
      name: 'Tea Lover',
      benefits: ['premium_wheels'],
      ends_at: '2027-07-01T00:00:00Z',
      fallback: 'Free',
    },
    refresh: () => {},
  },
} satisfies Meta<typeof CurrentMembership>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Active: Story = {};
export const Free: Story = {
  args: { value: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null } },
};
export const Lifetime: Story = {
  args: {
    value: {
      key: 'lover',
      name: 'Tea Lover',
      benefits: ['premium_wheels'],
      ends_at: null,
      fallback: null,
    },
  },
};
export const Unavailable: Story = {
  args: {
    value: {
      key: 'lover',
      name: 'Tea Lover',
      benefits: [],
      ends_at: '2020-01-01T00:00:00Z',
      fallback: 'Free',
    },
  },
};
export const Ukrainian: Story = {
  globals: { locale: 'ua', viewport: { value: 'phone' } },
  args: {
    value: {
      key: 'lover',
      name: 'Поціновувач чаю',
      benefits: ['premium_wheels'],
      ends_at: '2027-07-01T00:00:00Z',
      fallback: 'Безкоштовний',
    },
  },
};
export const Czech: Story = {
  globals: { locale: 'cs' },
  args: {
    value: {
      key: 'lover',
      name: 'Milovník čaje',
      benefits: ['premium_wheels'],
      ends_at: '2027-07-01T00:00:00Z',
      fallback: 'Zdarma',
    },
  },
};
