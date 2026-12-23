// Disposable paired typography study, D r2.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActionRow, Button, Heading, Text, RecordCard, FlavorChip } from '../design-system';
import { tokens as t } from '../design-system/tokens';
import { choices, spring } from './springMist';
import './TeaTypePrototype/samples.css';

const row = { justifyContent: 'space-between', flexWrap: 'wrap' } as const;
const rule = '1px solid ' + t.color.rule;
function Study() {
  const { i18n, t: translate } = useTranslation();
  const ua = i18n.language === 'ua';
  const [current, showCurrent] = useState(false);
  const face = current ? {} : { fontFamily: 'sample-shippori-mincho, ' + t.font.heading };
  const heading = current ? {} : { fontFamily: 'sample-lora, ' + t.font.heading };
  const tea = ua ? 'Весняний туман' : spring.tea.name;
  const kind = ua ? 'Улун' : spring.tea.type_name;
  return (
    <main
      style={{
        background: t.color.paper,
        minHeight: '100vh',
        padding: t.space[16],
      }}
    >
      <div style={{ maxWidth: 680, margin: 'auto' }}>
        <ActionRow style={{ ...row, paddingBottom: t.space[16] }}>
          <Heading level={1} size="card">
            {ua ? 'Поєднання шрифтів' : 'Paired typefaces'}
          </Heading>
          <Button aria-pressed={current} onClick={() => showCurrent(!current)}>
            {current
              ? ua
                ? 'До зразків'
                : 'Back to samples'
              : ua
                ? 'Порівняти з Georgia'
                : 'Compare with Georgia'}
          </Button>
        </ActionRow>
        <section
          style={{
            borderTop: rule,
            paddingBlock: t.space[16],
            display: 'grid',
            gap: t.space[10],
          }}
        >
          <ActionRow style={{ ...row, color: t.color.green }}>
            <strong>{current ? 'Georgia' : 'Shippori Mincho + Lora'}</strong>
            <Text tone="muted">{current ? (ua ? 'Поточний' : 'Current') : 500}</Text>
          </ActionRow>
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              gap: t.space[8],
              flexWrap: 'wrap',
            }}
          >
            <Heading size="display" style={face}>
              Tea Taster
            </Heading>
          </div>
          <RecordCard style={{ display: 'grid', gap: t.space[12] }}>
            <ActionRow style={row}>
              <Heading size="brand" style={face}>
                Tea Taster
              </Heading>
              <Text tone="muted">{translate('ui.tastings')}</Text>
            </ActionRow>
            <div style={{ borderTop: rule, paddingTop: t.space[12] }}>
              <Heading size="page" style={heading}>
                {tea}
              </Heading>
              <Text tone="muted">{kind} · Cloud Ridge · 2026</Text>
            </div>
            <Heading level={3} size="card" style={heading}>
              {ua ? 'Перший пролив' : 'First infusion'}
            </Heading>
            <Text>
              85 °C · 150 {ua ? 'мл' : 'ml'} · 4 {ua ? 'г' : 'g'} · 30 {ua ? 'с' : 's'}
            </Text>
            <ActionRow style={{ flexWrap: 'wrap' }}>
              {[choices[4], choices[9], choices[0]].map((c) => (
                <FlavorChip key={c.id} variant="review" label={ua ? c.ua : c.en} color={c.color} />
              ))}
            </ActionRow>
            <div>
              <Heading level={3} size="panel" style={heading}>
                {ua ? 'Нотатки' : 'Tasting notes'}
              </Heading>
              <Text>
                {ua
                  ? 'Аромат жасмину, легка медова солодкість і чистий післясмак.'
                  : 'Jasmine on the nose, a little honey and a clean finish.'}
              </Text>
            </div>
          </RecordCard>
        </section>
      </div>
    </main>
  );
}
const meta = {
  title: 'Pages/Prototypes/Tea Type',
  component: Study,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Study>;
export default meta;
type Story = StoryObj<typeof meta>;
export const D: Story = { name: 'D · Shippori Mincho + Lora · r2' };
