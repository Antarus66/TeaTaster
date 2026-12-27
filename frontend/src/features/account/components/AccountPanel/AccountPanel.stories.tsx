import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import {
  AccountPanel,
  type AccountState,
} from '@/features/account/components/AccountPanel/AccountPanel';

type Scenario =
  | 'member'
  | 'missing'
  | 'long'
  | 'offline'
  | 'stale'
  | 'verifiedExport'
  | 'verifiedDelete'
  | 'unavailable'
  | 'staff'
  | 'loading'
  | 'failure'
  | 'pending'
  | 'deleted';

function Fixture({ scenario }: { scenario: Scenario }) {
  const [mode, show] = useState(scenario);
  const retry = () => show('member');
  const erased = () => show('deleted');
  const pending = async () => {
    if (mode === 'failure') throw Error();

    if (mode === 'pending') await new Promise<void>(() => {});
  };

  const exportData = async () => {
    await pending();
    return new Blob(['{"example":true}'], { type: 'application/json' });
  };
  const details =
    mode === 'missing'
      ? { name: null, email: null, method: null, receipt: null }
      : {
          name: mode === 'long' ? 'Žaneta'.repeat(28) : 'Alex Novak',
          email:
            mode === 'long' ? 'member'.repeat(18) + '@example.invalid' : 'alex@example.invalid',
          method: 'GitHub',
          receipt: { version: 'v1.0', date: '2026-12-18T12:00:00Z' },
        };
  let state: AccountState;

  if (mode === 'loading' || mode === 'deleted') {
    state = { kind: mode };
  } else if (mode === 'offline') {
    state = { kind: 'failed', retry };
  } else {
    state = {
      kind: 'ready',
      access: {
        details,
        staff: mode === 'staff',
        verifyExport: mode === 'unavailable' ? undefined : async () => show('verifiedExport'),
        verifyDelete: mode === 'unavailable' ? undefined : async () => show('verifiedDelete'),
        erase: ['stale', 'verifiedExport', 'unavailable'].includes(mode) ? undefined : pending,
        exportData: ['stale', 'verifiedDelete', 'unavailable'].includes(mode)
          ? undefined
          : exportData,
      },
    };
  }

  return <AccountPanel key={mode} state={state} erased={erased} refresh={retry} />;
}

const meta = {
  title: 'Pages/Account',
  component: Fixture,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Fixture>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Member: Story = { args: { scenario: 'member' } };
export const Missing: Story = { args: { scenario: 'missing' } };
export const Long: Story = { args: { scenario: 'long' } };
export const Offline: Story = { args: { scenario: 'offline' } };
export const Verification: Story = { args: { scenario: 'stale' } };
export const VerifiedExport: Story = { args: { scenario: 'verifiedExport' } };
export const VerifiedDelete: Story = { args: { scenario: 'verifiedDelete' } };
export const Unavailable: Story = { args: { scenario: 'unavailable' } };
export const Staff: Story = { args: { scenario: 'staff' } };
export const Loading: Story = { args: { scenario: 'loading' } };
export const Failure: Story = { args: { scenario: 'failure' } };
export const Pending: Story = { args: { scenario: 'pending' } };
export const Deleted: Story = { args: { scenario: 'deleted' } };
