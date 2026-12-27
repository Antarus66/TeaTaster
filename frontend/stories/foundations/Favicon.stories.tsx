import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { publicIdentity } from '@/shared/constants';

import styles from '@stories/foundations/Favicon.module.css';

function BrowserTab() {
  const icons = [16, 32, 48, 64].map((size) => (
    <span
      key={size}
      aria-hidden="true"
      className={styles.icon}
      style={{ width: size, height: size }}
    />
  ));

  return (
    <div className={styles.tab}>
      {publicIdentity.displayName}
      {icons}
    </div>
  );
}

const meta = { title: 'Foundations/Favicon' } satisfies Meta;

export default meta;

export const LightAndDark: StoryObj<typeof meta> = {
  render: () => (
    <>
      <BrowserTab />
      <BrowserTab />
    </>
  ),
};
