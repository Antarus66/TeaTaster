import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Button,
  Input,
  Landscape,
  Panel,
  ScrollPanel,
  type ScrollPanelProps,
} from '@/design-system';
import { tokens } from '@/design-system/tokens';

function Example({
  compact = false,
  appearance,
}: Pick<ScrollPanelProps, 'compact' | 'appearance'>) {
  const { t, i18n } = useTranslation();
  const cs = i18n.language === 'cs';
  const ua = i18n.language === 'ua';
  const [small, setSmall] = useState(compact);
  const [more, setMore] = useState(false);
  const [paint, setPaint] = useState(true);

  const toggleSize = () => setSmall(!small);

  const toggleContent = () => setMore(!more);

  const togglePaint = () => setPaint(!paint);

  const inputs =
    more &&
    Array.from({ length: 10 }, (_, i) => (
      <Input key={i} aria-label={t('ui.infusion', { number: i + 1 })} />
    ));

  const details = (surface: ScrollPanelProps['appearance']) => (
    <ScrollPanel
      appearance={surface}
      title={t('ui.details')}
      compact={small}
      decoration={paint && <Landscape scene="bridge" />}
      footer={<Button>{t('ui.confirm')}</Button>}
    >
      <Input aria-label={t('ui.tea')} defaultValue="Spring Mist" />
      {inputs}
    </ScrollPanel>
  );

  return (
    <div style={{ display: 'grid', gap: tokens.space[16] }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: tokens.space[8] }}>
        <Button aria-pressed={small} onClick={toggleSize}>
          {cs ? 'Kompaktní' : ua ? 'Компактно' : 'Compact'}
        </Button>
        <Button aria-pressed={more} onClick={toggleContent}>
          {cs ? 'Další pole' : ua ? 'Додаткові поля' : 'More fields'}
        </Button>
        <Button aria-pressed={paint} onClick={togglePaint}>
          {cs ? 'Obrázek' : ua ? 'Малюнок' : 'Artwork'}
        </Button>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 270px), 1fr))',
          gridAutoRows: 390,
          maxWidth: 900,
          gap: tokens.space[24],
        }}
      >
        {details(appearance)}
        {appearance ? (
          details('woven')
        ) : (
          <ScrollPanel
            title={t('ui.selections')}
            compact={small}
            decoration={<Landscape scene="pine" />}
          >
            <span>
              {cs
                ? 'Zelený čaj s tóny jasmínu a růžových lístků'
                : ua
                  ? 'Зелений чай з ароматом жасмину та пелюсток троянди'
                  : 'Green tea with hints of jasmine and rose petals'}
            </span>
          </ScrollPanel>
        )}
        <Panel>Spring Mist</Panel>
      </div>
    </div>
  );
}

const meta = {
  title: 'Organisms/Scroll panel',
  component: Example,
  argTypes: {
    appearance: {
      control: 'select',
      options: ['woven', 'rolled-paper', 'pale-bamboo', 'celadon-silk'],
    },
  },
} satisfies Meta<typeof Example>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Comparison: Story = {};

export const Compact: Story = {
  args: { compact: true },
  globals: { viewport: { value: 'phone' } },
};

export const RolledPaper: Story = { args: { appearance: 'rolled-paper' } };
export const PaleBamboo: Story = { args: { appearance: 'pale-bamboo' } };
export const CeladonSilk: Story = { args: { appearance: 'celadon-silk' } };
