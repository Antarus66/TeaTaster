import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useTranslation } from 'react-i18next';

import { Heading, Surface, Text } from '@/design-system';
import { tokens } from '@/design-system/tokens';

import paper from '@/design-system/assets/paper/deepGrain.module.css';

const meta = {
  title: 'Foundations/Paper',
  component: Surface,
} satisfies Meta<typeof Surface>;

export default meta;

function Comparison() {
  const { t } = useTranslation();

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
        gap: tokens.space[16],
      }}
    >
      {([undefined, 'paper'] as const).map((variant) => (
        <Surface key={variant ?? 'default'} variant={variant}>
          <div style={{ padding: tokens.space[24], minHeight: tokens.size.panel }}>
            <Text tone="muted">{variant ? 'Surface variant="paper"' : 'Surface'}</Text>
            <Heading size="card">{t('ui.details')}</Heading>
            <Text>
              {t('ui.brewing')} · {t('ui.infusion', { number: 2 })}
            </Text>
          </div>
        </Surface>
      ))}
    </div>
  );
}

export const Surfaces: StoryObj<typeof meta> = { render: () => <Comparison /> };

export const PageBackground: StoryObj<typeof meta> = {
  parameters: { layout: 'fullscreen' },
  render: () => <Comparison />,
  play: async ({ canvasElement }) => {
    const body = canvasElement.ownerDocument.body;
    const texture = getComputedStyle(body).backgroundImage;

    if (
      texture === 'none' ||
      getComputedStyle(canvasElement.firstElementChild!.lastElementChild!).backgroundImage ===
        'none'
    ) {
      throw new Error('Missing paper texture');
    }
  },
};

export const DeepGrain: StoryObj<typeof meta> = {
  render: () => (
    <div
      className={paper.deepGrain}
      style={{ backgroundColor: tokens.wheel.blush, minHeight: tokens.size.panel }}
    />
  ),
};
