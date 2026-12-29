import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ProviderActions, Text, type SignInProvider } from '@/design-system';

function Example({
  enabled,
  onSelect,
}: {
  enabled?: readonly SignInProvider[];
  onSelect: (provider: SignInProvider) => void;
}) {
  const { t } = useTranslation();
  const [selection, select] = useState<SignInProvider>();

  const providerLabel = (provider: string) => t('ui.provider', { provider });
  const choose = (provider: SignInProvider) => {
    select(provider);
    onSelect(provider);
  };

  return (
    <>
      <ProviderActions enabled={enabled} label={providerLabel} onSelect={choose} />
      <Text role="status">{selection}</Text>
    </>
  );
}

const meta = {
  title: 'Molecules/Provider actions',
  component: Example,
  args: { onSelect: fn() },
} satisfies Meta<typeof Example>;

export default meta;
type Story = StoryObj<typeof meta>;

async function checkFace(button: HTMLElement, size: number[]) {
  const face = button.querySelector('span[aria-hidden="true"]');

  if (!face) throw Error('Missing decorative provider button face');

  await expect(face).toHaveStyle({
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: 'rgb(255, 255, 255)',
    borderWidth: size[0] === 40 ? '0px' : '1px',
  });
  const source = new URL(getComputedStyle(face).backgroundImage.slice(5, -2));

  if (source.protocol !== 'data:') await expect(source.origin).toBe(location.origin);

  const image = new Image();
  image.src = source.href;
  await image.decode();
  await expect([image.naturalWidth, image.naturalHeight]).toEqual(size);
}

export const SignIn: Story = {
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const choices = canvas.getAllByRole('button');
    const names = ['Google', 'Facebook', 'GitHub'];
    const dimensions = [
      [40, 40],
      [2084, 2084],
      [98, 96],
    ];
    await expect(choices).toHaveLength(names.length);

    for (const [index, button] of choices.entries()) {
      await expect(button).toHaveAccessibleName(
        new RegExp('^(Sign in with|Увійти через|Přihlásit se přes) ' + names[index] + '$'),
      );
      await expect(button).toHaveStyle({
        backgroundColor: 'rgba(0, 0, 0, 0)',
        borderWidth: '0px',
        boxShadow: 'none',
      });
      await expect(button.getBoundingClientRect().width).toBeGreaterThanOrEqual(44);
      await expect(button.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
      await checkFace(button, dimensions[index]);
    }

    const body = within(canvasElement.ownerDocument.body);
    const [google, facebook, github] = choices;
    await userEvent.hover(google);
    await expect(await body.findByRole('tooltip')).toHaveTextContent(
      google.getAttribute('aria-label') ?? '',
    );
    await userEvent.unhover(google);
    await userEvent.tab();
    await expect(google).toHaveFocus();
    await userEvent.tab();
    await expect(facebook).toHaveFocus();
    await expect(facebook).toHaveStyle({ outlineStyle: 'solid' });
    await waitFor(() =>
      expect(body.getByRole('tooltip')).toHaveTextContent(
        facebook.getAttribute('aria-label') ?? '',
      ),
    );
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('status')).toHaveTextContent('facebook');
    await expect(args.onSelect).toHaveBeenCalledTimes(1);
    await userEvent.tab();
    await expect(github).toHaveFocus();
    await userEvent.click(github);
    await expect(args.onSelect).toHaveBeenCalledTimes(2);
    await expect(args.onSelect).toHaveBeenLastCalledWith('github');
  },
};

export const UkrainianPhone: Story = {
  ...SignIn,
  globals: { locale: 'ua', viewport: { value: 'phone' } },
};

export const Czech: Story = {
  ...SignIn,
  globals: { locale: 'cs' },
};

export const FacebookAndGitHub: Story = {
  args: { enabled: ['github', 'facebook'] },
  play: async ({ args, canvas, userEvent }) => {
    const buttons = canvas.getAllByRole('button');
    await expect(buttons).toHaveLength(2);
    const [facebook, github] = buttons;
    await expect(facebook).toHaveAccessibleName(/Facebook$/);
    await expect(github).toHaveAccessibleName(/GitHub$/);
    await userEvent.tab();
    await expect(facebook).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onSelect).toHaveBeenLastCalledWith('facebook');
    await userEvent.tab();
    await expect(github).toHaveFocus();
    await userEvent.click(github);
    await expect(args.onSelect).toHaveBeenLastCalledWith('github');
  },
};

export const GitHubOnly: Story = {
  args: { enabled: ['github'] },
  globals: { locale: 'ua', viewport: { value: 'phone' } },
  play: async ({ args, canvas, userEvent }) => {
    const github = canvas.getByRole('button');
    await expect(github).toHaveAccessibleName(/GitHub$/);
    await userEvent.tab();
    await expect(github).toHaveFocus();
    await userEvent.click(github);
    await expect(args.onSelect).toHaveBeenCalledWith('github');
  },
};
