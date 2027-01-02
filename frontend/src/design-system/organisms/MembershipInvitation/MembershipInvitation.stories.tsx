import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MembershipInvitation, type MembershipInvitationProps } from '@/design-system';

const copies = {
  en: {
    title: 'A place for you at the tea table',
    message: 'A gift to help you discover something new in the tea you love.',
    duration: 'Six months from acceptance',
    account: 'Accept for',
    signIn: 'Sign in or create an account',
    accept: 'Accept gift',
    requestCode: 'Send a verification code',
    code: 'Verification code',
    verify: 'Verify and accept',
    retry: 'Try again',
    accepted: 'Your gift is ready',
  },
  ua: {
    title: 'За чайним столом на вас чекає місце',
    message: 'Подарунок, який допоможе відкрити щось нове в улюбленому чаї.',
    duration: 'Шість місяців від прийняття',
    account: 'Прийняти для',
    signIn: 'Увійти або створити обліковий запис',
    accept: 'Прийняти подарунок',
    requestCode: 'Надіслати код підтвердження',
    code: 'Код підтвердження',
    verify: 'Підтвердити й прийняти',
    retry: 'Спробувати ще раз',
    accepted: 'Ваш подарунок готовий',
  },
  cs: {
    title: 'U čajového stolu je pro vás místo',
    message: 'Dárek pro objevování nových chutí ve vašem oblíbeném čaji.',
    duration: 'Šest měsíců od přijetí',
    account: 'Přijmout pro',
    signIn: 'Přihlásit se nebo vytvořit účet',
    accept: 'Přijmout dárek',
    requestCode: 'Poslat ověřovací kód',
    code: 'Ověřovací kód',
    verify: 'Ověřit a přijmout',
    retry: 'Zkusit znovu',
    accepted: 'Váš dárek je připraven',
  },
};
function Example({
  phase,
  busy = false,
  error,
}: {
  phase: MembershipInvitationProps['phase'];
  busy?: boolean;
  error?: string;
}) {
  const { i18n } = useTranslation();
  const locale = i18n.language === 'ua' || i18n.language === 'cs' ? i18n.language : 'en';
  const [code, setCode] = useState('');
  const noop = () => {};
  return (
    <div style={{ maxWidth: 520, margin: 'auto', padding: 'var(--tt-space-24)' }}>
      <MembershipInvitation
        copy={copies[locale]}
        plan="Tea Lover"
        name={phase === 'guest' ? undefined : 'Alex Novak'}
        phase={phase}
        busy={busy}
        error={error}
        code={code}
        onCode={setCode}
        onSignIn={noop}
        onAccept={noop}
        onRequestCode={noop}
      />
    </div>
  );
}
const meta = {
  title: 'Organisms/Membership invitation',
  component: Example,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Guest: Story = { args: { phase: 'guest' } };
export const Confirm: Story = { args: { phase: 'ready' } };
export const Proof: Story = { args: { phase: 'proof' } };
export const Accepted: Story = { args: { phase: 'accepted' } };
export const Busy: Story = { args: { phase: 'ready', busy: true } };
export const Error: Story = { args: { phase: 'proof', error: 'The code is incorrect.' } };
