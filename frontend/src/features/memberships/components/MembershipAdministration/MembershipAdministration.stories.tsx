import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { MembershipAdministration } from '@/features/memberships/components/MembershipAdministration/MembershipAdministration';
import type {
  MembershipAdministrationApi,
  Matrix,
} from '@/features/memberships/types/administration.types';

const initial: Matrix = {
  features: ['premium_wheels'],
  plans: [
    { key: 'free', name: 'Free', priority: 0, benefits: [], is_active: true },
    {
      key: 'lover',
      name: 'Tea Lover',
      priority: 10,
      benefits: ['premium_wheels'],
      is_active: true,
    },
    {
      key: 'master',
      name: 'Tea Master',
      priority: 20,
      benefits: ['premium_wheels'],
      is_active: true,
    },
  ],
};
const api: MembershipAdministrationApi = {
  readMatrix: async () => ({ data: initial, tag: '"fixture"' }),
  saveMatrix: async (body) => ({
    data: {
      ...initial,
      plans: initial.plans.map((plan) => ({
        ...plan,
        benefits: body.plans?.find((item) => item.key === plan.key)?.benefits ?? plan.benefits,
      })),
    },
    tag: '"saved"',
  }),
  readGrants: async () => ({
    page: 1,
    page_size: 50,
    total: 1,
    results: [
      {
        id: '00000000-0000-4000-8000-000000000001',
        identity: '00000000-0000-4000-8000-000000000002',
        member: 'Alex Novak',
        plan: 'lover',
        starts_at: '2026-01-01T00:00:00Z',
        ends_at: null,
        revoked_at: null,
        created_at: '2026-01-01T00:00:00Z',
        reason: '',
        version: 1,
      },
    ],
  }),
  revokeGrant: async () => {},
};
const meta = {
  title: 'Pages/Membership administration',
  component: MembershipAdministration,
  args: { api },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof MembershipAdministration>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Plans: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const checkbox = (await canvas.findAllByRole('checkbox'))[0];
    await userEvent.click(checkbox);
    await userEvent.click(canvas.getAllByRole('button')[0]);
    await expect(await canvas.findByRole('status')).toBeVisible();
  },
};
export const Phone: Story = { globals: { locale: 'ua', viewport: { value: 'phone' } } };
export const Czech: Story = { globals: { locale: 'cs' } };
export const Failure: Story = {
  args: {
    api: {
      ...api,
      readMatrix: async () => {
        throw Error('offline');
      },
    },
  },
};
