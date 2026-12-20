import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { SessionContext } from '../components/session';
import { DraftContext } from '../components/Drafts';
import Layout from '../components/Layout';
import HistoryResults from '../components/HistoryResults';
import MemberHeading from '../components/MemberHeading';
import HistoryFilters, { type Filters } from '../components/HistoryFilters';
import { useTranslation } from 'react-i18next';
import { projectReview } from '../models/review';
import { tastingDate } from '../i18n/format';
import { FlavorChip, ChipList, Heading, Panel, Text } from '../design-system';
import Home from '../pages';
import Collection from '../pages/collection';
import Trash from '../pages/trash';
import { spring, comparison, choices } from './springMist';
import { liveDraft } from './LiveFixture';
import { historicalWheel } from './historicalWheel';

const noop = () => {};
const data = {
  results: [
    spring,
    ...['High Mountain', 'Silver Needle'].map((name, i) => ({
      ...spring,
      id: i + 2,
      tea: { ...spring.tea, name },
      choices: choices.slice(2, 7 + i),
    })),
  ],
  aromas: choices,
  total: 3,
};
const member = {
  id: '1',
  name: 'Pat',
  email: 'pat@example.invalid',
  image: null,
  role: 'member' as const,
};
const types = [
  { id: 1, name: 'Oolong' },
  { id: 2, name: 'Black' },
];
function History({
  empty = false,
  compact = false,
  comparisonMode = false,
  pending = false,
  error = false,
}) {
  const [query, apply] = useState<Filters>(
    empty
      ? { type: '2', aroma: '0' }
      : compact
        ? { type: '1' }
        : { type: '1', start: '2025-01-01' },
  );
  const filtered = !!Object.keys(query).length;
  const { t, i18n } = useTranslation();
  if (comparisonMode) {
    const model = projectReview({ ...comparison, wheel: historicalWheel }, i18n.language, (key) =>
      t(key),
    );
    return (
      <main
        style={{ maxWidth: 1200, margin: '24px auto', display: 'flex', gap: 32, flexWrap: 'wrap' }}
      >
        <section style={{ flex: '0 1 500px' }}>
          <Heading>{t('ui.tastings')}</Heading>
          <HistoryResults
            data={{ ...data, total: 1, results: [spring] }}
            filtered={false}
            pending={false}
            error={false}
            clear={noop}
            start={noop}
          />
        </section>
        <section style={{ flex: '1 1 500px' }}>
          <Heading>{t('ui.details')}</Heading>
          <Panel>
            <Heading>{spring.tea.name}</Heading>
            <Text tone="muted">
              {tastingDate(spring.started_at, i18n.language, true)} · {model.facts}
            </Text>
            {model.groups.map((group) => (
              <div key={group.number}>
                <strong>{t('ui.infusion', { number: group.number })}</strong>
                <ChipList>
                  {group.picks.map((id) => {
                    const pick = model.choices.get(id)!;
                    return (
                      <FlavorChip key={id} variant="review" label={pick.label} color={pick.color} />
                    );
                  })}
                </ChipList>
              </div>
            ))}
          </Panel>
        </section>
      </main>
    );
  }
  return (
    <>
      <main className="paper listing">
        <MemberHeading start={noop} ready resume={noop} />
        <HistoryFilters query={query} types={types} data={data} onApply={apply} />
        <HistoryResults
          data={empty && filtered ? { ...data, total: 0, results: [] } : data}
          filtered={filtered}
          pending={pending}
          error={error}
          clear={() => apply({})}
          start={noop}
        />
      </main>
    </>
  );
}
const meta = {
  title: 'Pages/History',
  parameters: { layout: 'fullscreen' },
  beforeEach: () => {
    const original = window.fetch;
    const responses: Record<string, unknown> = {
      'wheels/current/': liveDraft.wheel,
      'teas/': data.results.map((r) => ({ ...r.tea, id: r.id })),
      'tea-types/': types,
      'trash/': [spring],
    };
    window.fetch = async (input, init) => {
      if (typeof input !== 'string' || !input.startsWith('/api/v1/')) return original(input, init);
      const key = input.slice(8);
      return key in responses ? Response.json(responses[key]) : new Response(null, { status: 404 });
    };
    return () => {
      window.fetch = original;
    };
  },
  decorators: [
    (Story, ctx) => (
      <SessionContext.Provider
        value={{
          user: ctx.name === 'Guest' ? null : member,
          failed: false,
          login: noop,
          logout: noop,
          refresh: noop,
        }}
      >
        <DraftContext.Provider
          value={{
            ready: true,
            start: noop,
            resume: noop,
            edit: async () => false,
            acknowledge: async () => {},
          }}
        >
          <Layout>
            <Story />
          </Layout>
        </DraftContext.Provider>
      </SessionContext.Provider>
    ),
  ],
  render: () => <History />,
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Desktop: Story = {};
export const Phone: Story = {
  render: () => <History compact />,
  globals: { viewport: { value: 'phone' } },
};
export const NoResults: Story = { render: () => <History empty /> };
export const Loading: Story = { render: () => <History pending /> };
export const Failure: Story = { render: () => <History error /> };
export const Comparison: Story = {
  render: () => <History comparisonMode />,
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('.record .pill')).toHaveLength(15);
    await expect(
      within(canvasElement).getAllByText('Lemon', { exact: true }).length,
    ).toBeGreaterThanOrEqual(3);
  },
};
export const Guest: Story = {
  render: () => <Home />,
  play: async ({ canvas }) => {
    (await canvas.findByLabelText('Lemon')).focus();
  },
};
export const Library: Story = {
  render: () => <Collection />,
  play: async ({ canvas }) => {
    await userEvent.click((await canvas.findAllByRole('button', { name: 'Edit' }))[0]);
  },
};
export const Bin: Story = { render: () => <Trash /> };
export const Drawer: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByLabelText('Open menu'));
  },
};
export const Profile: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByLabelText('Profile menu'));
  },
};
