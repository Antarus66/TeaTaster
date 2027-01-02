import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { MembershipCard } from '@/features/memberships';

const meta = {
  title: 'Pages/Membership card',
  component: MembershipCard,
  args: {
    title: 'Membership',
    plan: 'Tea Lover',
    duration: 'Through 30 June 2027',
    benefits: ['Premium wheels'],
    fallback: 'Your account returns to Free on 1 July.',
  },
} satisfies Meta<typeof MembershipCard>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Active: Story = {};
export const Lifetime: Story = { args: { duration: 'Lifetime', fallback: undefined } };
export const Free: Story = {
  args: { plan: 'Free', duration: 'No expiration', benefits: [], fallback: undefined },
};
export const Ukrainian: Story = {
  args: {
    title: 'Членство',
    plan: 'Поціновувач чаю',
    duration: 'До 30 червня 2027',
    benefits: ['Преміальні кола'],
    fallback: 'З 1 липня діятиме безкоштовний план.',
  },
  globals: { locale: 'ua', viewport: { value: 'phone' } },
};
export const Czech: Story = {
  args: {
    title: 'Členství',
    plan: 'Milovník čaje',
    duration: 'Do 30. června 2027',
    benefits: ['Prémiová kola'],
    fallback: 'Od 1. července platí bezplatný plán.',
  },
  globals: { locale: 'cs' },
};
