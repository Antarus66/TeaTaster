import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';

import { Button } from '@/design-system';

import { SignInDialog } from '@/features/account/components/SignInDialog';
import { PasswordView } from '@/features/account/components/PasswordView/PasswordView';
import { SignInContext } from '@/features/account/hooks/contexts/signInContext';
import { SessionContext } from '@/features/account/hooks/useSession';

const email = 'lin@example.test';
const noop = () => {};

const meta = {
  title: 'Pages/Account/Email and password',
  component: PasswordView,
  parameters: { layout: 'fullscreen' },
  args: { signUp: true, reset: true, onSubmit: noop, onConfirm: noop, onRetry: noop },
} satisfies Meta<typeof PasswordView>;

export default meta;
type Story = StoryObj<typeof meta>;

function ChooserExample({ withProviders }: { withProviders: boolean }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const show = () => setOpen(true);

  return (
    <SessionContext.Provider
      value={{
        user: null,
        failed: false,
        offeredProviders: withProviders ? ['google', 'facebook', 'github'] : [],
        emailActions: { signIn: true, signUp: true, reset: true },
        login: noop,
        logout: noop,
        refresh: noop,
      }}
    >
      <SignInContext.Provider value={{ status: 'ready', start: noop, retry: noop }}>
        <Button onClick={show}>Sign in</Button>
        <SignInDialog open={open} onClose={close} />
      </SignInContext.Provider>
    </SessionContext.Provider>
  );
}

export const Chooser: Story = {
  args: { screen: { kind: 'sign-in' } },
  render: () => <ChooserExample withProviders />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Sign in' }));
    const dialog = await within(canvasElement.ownerDocument.body).findByRole('dialog');
    await expect(dialog.querySelector('a[href="/account/sign-in"]')).toBeVisible();
  },
};

export const EmailOnlyChooser: Story = {
  ...Chooser,
  render: () => <ChooserExample withProviders={false} />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Sign in' }));
    const dialog = await within(canvasElement.ownerDocument.body).findByRole('dialog');
    await expect(dialog.querySelector('a[href="/account/sign-in"]')).toBeVisible();
    await expect(dialog.querySelector('[aria-label$="GitHub"]')).toBeNull();
  },
};

export const SignIn: Story = { args: { screen: { kind: 'sign-in' } } };
export const SignUp: Story = { args: { screen: { kind: 'sign-up' } } };
export const UkrainianPhone: Story = {
  ...SignUp,
  globals: { locale: 'ua', viewport: { value: 'phone' } },
};
export const CzechPhone: Story = {
  ...SignIn,
  globals: { locale: 'cs', viewport: { value: 'phone' } },
};
export const InvalidCredentials: Story = {
  args: { screen: { kind: 'sign-in', email }, error: 'credentials' },
};
export const Pending: Story = { args: { screen: { kind: 'sign-up' }, busy: true } };
export const CheckEmail: Story = { args: { screen: { kind: 'check-email', email } } };
export const VerifyEmail: Story = { args: { screen: { kind: 'verify', email } } };
export const EmailConfirmed: Story = { args: { screen: { kind: 'verified' } } };
export const ExpiredVerification: Story = { args: { screen: { kind: 'expired-verification' } } };
export const RequestReset: Story = { args: { screen: { kind: 'request-reset' } } };
export const ResetSent: Story = { args: { screen: { kind: 'reset-sent', email } } };
export const SetPassword: Story = {
  args: { screen: { kind: 'set-password' } },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show password' }));
    await expect(canvas.getByLabelText('New password')).toHaveAttribute('type', 'text');
    await userEvent.click(canvas.getByRole('button', { name: 'Hide password' }));
  },
};
export const ExpiredReset: Story = { args: { screen: { kind: 'expired-reset' } } };
export const ResetDone: Story = { args: { screen: { kind: 'reset-done' } } };
export const PasswordProof: Story = { args: { screen: { kind: 'proof' } } };
export const Unavailable: Story = { args: { screen: { kind: 'unavailable' } } };
