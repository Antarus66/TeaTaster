import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, waitFor } from 'storybook/test';
import { useTranslation } from 'react-i18next';

import { PublicReview } from '@/features/sharing/components/PublicReview';
import { LangControls } from '@/features/shell';
import type { View } from '@/shared/types/profile';
import type { Display } from '@/shared/types/tasting';
import { catalog } from '@stories/tasting/LiveFixture';
import { dianHong } from '@/design-system/profile/dianHong';
import type { DesignId } from '@/design-system/wheels';

type Props = {
  wheel: Exclude<DesignId, 'classic'>;
  initial: View;
};

function Session({ wheel }: Props) {
  const { i18n } = useTranslation();
  const labels =
    i18n.language === 'ua'
      ? dianHong.translations.ua
      : i18n.language === 'cs'
        ? dianHong.translations.cs
        : dianHong.translations.en;
  const { root, revision } = catalog.editions[wheel];
  const result: Display = {
    wheel: { root, revision },
    tracking: dianHong.tracking,
    tea: { ...dianHong.tea, type_name: labels.type_name },
    started_at: dianHong.started_at,
    groups: dianHong.groups,
    rating: dianHong.rating,
    notes: labels.notes,
  };
  return <PublicReview key={wheel} result={result} language={<LangControls />} />;
}

const meta = {
  title: 'Tea views/Dian Hong',
  component: Session,
  parameters: { layout: 'fullscreen' },
  args: { wheel: 'shino', initial: 'profile' },
  argTypes: {
    wheel: {
      options: [
        'shino',
        'cloudy-mountains',
        'citrus',
        'minimalist',
        'lotus',
        'brush',
        'ripple',
        'folds',
      ],
      control: 'select',
    },
    initial: { control: false },
  },
} satisfies Meta<typeof Session>;
export default meta;
type Story = StoryObj<typeof meta>;

export const A: Story = {
  name: 'A · Honey and malt',
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    if (args.initial === 'wheel') return;

    const tabs = await canvas.findAllByRole('tab');
    const profile = args.initial === 'profile';
    await userEvent.click(tabs[profile ? 1 : 2]);
    await waitFor(
      () =>
        expect(
          canvasElement.querySelector(profile ? '[data-ready="2d"]' : '[data-ready="3d"]'),
        ).toHaveAttribute('data-points', '38'),
      { timeout: 10000 },
    );
  },
};
