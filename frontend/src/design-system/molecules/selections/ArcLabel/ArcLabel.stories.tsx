import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useTranslation } from 'react-i18next';

import { ArcLabel } from '@/design-system';

function Sample({ narrow }: { narrow: boolean }) {
  const { i18n } = useTranslation();
  const label =
    i18n.language === 'cs'
      ? 'OŘECHY A SEMENA'
      : i18n.language === 'ua'
        ? 'ГОРІХИ І НАСІННЯ'
        : 'NUTS / SEEDS';
  const props = { label, radius: 100, length: narrow ? 85 : 156, size: 15, weight: 400 };

  return (
    <svg
      viewBox="-120 -120 240 240"
      width="260"
      role="img"
      aria-label={label}
      fill="var(--tt-wheel-ink)"
      style={{ fontFamily: 'var(--tt-font-wheel)' }}
    >
      <ArcLabel {...props} reverse={false} />
      <ArcLabel {...props} reverse rotation={180} />
    </svg>
  );
}

const meta = { title: 'Atoms/Arc label', component: Sample } satisfies Meta<typeof Sample>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Directions: Story = { args: { narrow: false } };
export const Narrow: Story = { args: { narrow: true }, globals: { locale: 'ua' } };
