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
  readInvitations: async () => ({
    results: [
      {
        id: '00000000-0000-4000-8000-000000000003',
        email: 'anna@example.org',
        plan: 'Tea Lover',
        duration_months: 6,
        created_at: '2027-01-01T00:00:00Z',
        expires_at: '2027-01-15T00:00:00Z',
        status: 'pending',
      },
    ],
    next: null,
  }),
  issueInvitation: async () => {},
  revokeInvitation: async () => {},
  resendInvitation: async () => {},
  searchMembers: async () => ({
    results: [{ id: '00000000-0000-4000-8000-000000000002', name: 'Alex Novak' }],
    has_more: false,
  }),
  readPlans: async () => initial.plans,
  createPlan: async () => {},
  updatePlan: async () => {},
  createGrant: async () => {},
  replaceGrant: async () => {},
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

export const GrantCreation: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Section' }), 'grants');
    await canvas.findByText('Alex Novak');
    await userEvent.click(canvas.getByRole('button', { name: 'New grant' }));
    const editor = canvas.getByRole('button', { name: 'Grant access' }).closest('form');

    if (!editor) throw Error('Missing grant form');

    await userEvent.type(within(editor).getByRole('textbox', { name: 'Find a member' }), 'Alex');
    await userEvent.click(canvas.getByRole('button', { name: 'Search' }));
    await userEvent.selectOptions(
      await canvas.findByRole('combobox', { name: 'Member' }),
      '00000000-0000-4000-8000-000000000002',
    );
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Plan' }), 'lover');
    await userEvent.click(canvas.getByRole('button', { name: 'Grant access' }));
    await expect(canvas.queryByRole('button', { name: 'Grant access' })).not.toBeInTheDocument();
  },
};

export const Invitation: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Section' }), 'invitations');
    await canvas.findByText('anna@example.org');
    await userEvent.click(canvas.getByText('New invitation'));
    await userEvent.type(canvas.getByRole('textbox', { name: 'Email' }), 'friend@example.org');
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Plan' }), 'lover');
    await userEvent.click(canvas.getByRole('button', { name: 'Send invitation' }));
    await expect(
      await canvas.findByText('Invitation created. Delivery is not confirmed.'),
    ).toBeVisible();
  },
};
export const InvitationsUkrainian: Story = {
  globals: { locale: 'ua', viewport: { value: 'phone' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Розділ' }), 'invitations');
    await expect(await canvas.findByText('anna@example.org')).toBeVisible();
  },
};
export const InvitationsCzech: Story = {
  globals: { locale: 'cs' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Sekce' }), 'invitations');
    await expect(await canvas.findByText('anna@example.org')).toBeVisible();
  },
};

const never = () => new Promise<never>(() => {});
const offline = async () => {
  throw Error('offline');
};
async function openSection(canvasElement: HTMLElement, section: string) {
  const canvas = within(canvasElement);
  await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Section' }), section);
  return canvas;
}
export const PlansLoading: Story = { args: { api: { ...api, readMatrix: never } } };
export const PlansEmpty: Story = {
  args: {
    api: {
      ...api,
      readMatrix: async () => ({ data: { ...initial, features: [] }, tag: '"empty"' }),
    },
  },
};
export const PlansStaleSave: Story = {
  args: { api: { ...api, saveMatrix: offline } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click((await canvas.findAllByRole('checkbox'))[0]);
    await userEvent.click(canvas.getAllByRole('button')[0]);
    await expect(
      await canvas.findByText('Could not save. Reload to review current values.'),
    ).toBeVisible();
  },
};
export const GrantsLoading: Story = {
  args: { api: { ...api, readGrants: never } },
  play: async ({ canvasElement }) => {
    const canvas = await openSection(canvasElement, 'grants');
    await expect(await canvas.findByRole('status')).toBeVisible();
  },
};
export const GrantsEmpty: Story = {
  args: {
    api: { ...api, readGrants: async () => ({ results: [], page: 1, page_size: 50, total: 0 }) },
  },
  play: async ({ canvasElement }) => {
    const canvas = await openSection(canvasElement, 'grants');
    await expect(await canvas.findByText('No matching members')).toBeVisible();
  },
};
export const GrantsFailure: Story = {
  args: { api: { ...api, readGrants: offline } },
  play: async ({ canvasElement }) => {
    const canvas = await openSection(canvasElement, 'grants');
    await expect(await canvas.findByText(/Could not load membership administration/)).toBeVisible();
  },
};
export const InvitationsLoading: Story = {
  args: { api: { ...api, readInvitations: never } },
  play: async ({ canvasElement }) => {
    const canvas = await openSection(canvasElement, 'invitations');
    await expect(await canvas.findByRole('status')).toBeVisible();
  },
};
export const InvitationsEmpty: Story = {
  args: { api: { ...api, readInvitations: async () => ({ results: [], next: null }) } },
  play: async ({ canvasElement }) => {
    const canvas = await openSection(canvasElement, 'invitations');
    await expect(await canvas.findByText('No matching invitations')).toBeVisible();
  },
};
export const InvitationsFailure: Story = {
  args: { api: { ...api, readInvitations: offline } },
  play: async ({ canvasElement }) => {
    const canvas = await openSection(canvasElement, 'invitations');
    await expect(await canvas.findByText(/Could not complete the invitation action/)).toBeVisible();
  },
};
