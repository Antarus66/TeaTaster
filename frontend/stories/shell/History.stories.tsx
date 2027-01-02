import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import {
  ArchiveButton,
  ArchiveDrawer,
  ChipList,
  FlavorChip,
  Heading,
  Panel,
  Text,
} from '@/design-system';
import HistoryFilters, {
  type Filters,
} from '@/features/history/components/HistoryFilters/HistoryFilters';
import { tiles } from '@stories/history/tiles';
import { album, matchesFilters } from '@stories/history/album';
import { Timeline } from '@/features/history';
import { calendarPage, calendarTypes, aromas } from '@stories/shell/calendar';
import homeStyles from '@/features/shell/components/Home/Home.module.css';
import { expect, waitFor, userEvent, within } from 'storybook/test';
import { useTranslation } from 'react-i18next';

import { readSession } from '@/features/account/services/session';
import { resetDiscovery } from '@/shared/http';
import * as wire from '@stories/shell/discovery';
import { SessionContext } from '@/features/account';
import { DraftContext } from '@/features/tasting';
import { Layout } from '@/features/shell';
import HistoryResults from '@/features/history/components/HistoryResults';
import MemberHeading from '@/features/history/components/MemberHeading';
import { AromaTree } from '@/shared/models/wheel';
import { projectReview } from '@/shared/models/tasting';
import { tastingDate } from '@/shared/i18n/format';
import type { RawAroma } from '@/shared/types/wheel';
import Home from '@/pages';
import Collection from '@/pages/collection';

import { choices, comparison, spring } from '@stories/review/springMist';
import {
  catalog,
  citrusDraft,
  flowingDraft,
  liveDraft,
  mountainDraft,
} from '@stories/tasting/LiveFixture';
import { historicalWheel } from '@stories/review/historicalWheel';

import listingStyles from '@/design-system/styles/layout/listing.module.css';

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
  membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
  premium_styles: false,
  role: 'member' as const,
};

function History({ empty = false, compact = false, comparisonMode = false, calendar = false }) {
  const initialFilters = calendar
    ? {}
    : empty
      ? { type: '2', aroma: aromas[0].id }
      : compact
        ? { type: '1' }
        : { type: '1', start: '2025-01-01' };
  const { t, i18n } = useTranslation();

  if (comparisonMode) {
    const model = projectReview({ ...comparison, wheel: historicalWheel }, i18n.language, (key) =>
      t(key),
    );

    const groups = model.groups.map((group) => {
      const picks = group.picks.map((id) => {
        const pick = model.choices.get(id)!;

        return <FlavorChip key={id} variant="review" label={pick.label} color={pick.color} />;
      });

      return (
        <div key={group.number}>
          <Text>{t('ui.infusion', { number: group.number })}</Text>
          <ChipList>{picks}</ChipList>
        </div>
      );
    });

    return (
      <main
        style={{ maxWidth: 1200, margin: '24px auto', display: 'flex', gap: 32, flexWrap: 'wrap' }}
      >
        <section style={{ flex: '0 1 500px' }}>
          <Heading>{t('ui.tastings')}</Heading>
          <HistoryResults
            data={{
              ...data,
              total: 1,
              results: [
                {
                  ...spring,
                  profile: { ...spring.profile, tree: new AromaTree(historicalWheel.root) },
                },
              ],
            }}
            filtered={false}
            pending={false}
            error={false}
            retry={noop}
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
            {groups}
          </Panel>
        </section>
      </main>
    );
  }

  return (
    <main
      className={`paper listing ${listingStyles.paper} ${listingStyles.listing} ${homeStyles.history}`}
    >
      <MemberHeading start={noop} ready resume={calendar ? undefined : noop} />
      <Timeline start={noop} owner={member.id} initialFilters={initialFilters} today="2026-12-29" />
    </main>
  );
}

const meta = {
  title: 'Pages/History',
  parameters: { layout: 'fullscreen' },
  beforeEach: async ({ parameters, name }) => {
    const original = window.fetch;
    // Wire examples need timezone offsets and UUIDs. Keep the local story's
    // display dates and the IDs used by the wheel comparison unchanged.
    const started = new Date(spring.started_at).toISOString();
    const { id, tea, tracking, rating } = spring;
    const card = { id, tea, tracking, rating, started_at: started };
    let failed = false;
    const archivedTea = { ...spring.tea, id: 9001, name: 'Osmanthus' };
    const teas = data.results.map((r) => ({ ...r.tea, id: r.id }));
    let nodeId = 0;
    function wireNode(node: RawAroma): RawAroma {
      nodeId += 1;
      return {
        ...node,
        id: '78f98764-c264-47fb-8504-' + String(nodeId).padStart(12, '0'),
        children: node.children?.map(wireNode),
      };
    }

    const edition = parameters.mountains
      ? mountainDraft.wheel
      : parameters.shino
        ? catalog.shino.wheel
        : parameters.citrus || name === 'Guest' || parameters.guest
          ? citrusDraft.wheel
          : parameters.flowing
            ? flowingDraft.wheel
            : parameters.minimalist
              ? catalog.draft.wheel
              : liveDraft.wheel;
    const root = edition.root;
    const wheel = {
      ...edition,
      published: started,
      root: { ...root, children: root.children.map(wireNode) },
    };
    const responses: Record<
      string,
      { id: number; archived_at?: string | null; entry_version?: string }[]
    > = {
      'teas/': teas,
      'trash/': [{ ...card, entry_version: '101cf6c7-4546-40cf-9923-c87ac07c8c0c' }],
      'teas/?archived=true': [{ ...archivedTea, archived_at: started }],
    };
    window.fetch = async (input, init) => {
      if (typeof input !== 'string' || !input.startsWith('/api/v2/')) return original(input, init);

      const key = input.slice(8);

      if (key === 'session/') return wire.session(name === 'Guest' || Boolean(parameters.guest));

      if (key === 'wheels/current/') return wire.self('wheels/' + wheel.id + '/', wheel);

      if (key === 'tea-types/') return wire.self(key, calendarTypes);

      if (key.startsWith('tastings/?')) {
        const bounded = new URLSearchParams(key.split('?')[1]).has('end');
        const target = bounded ? 'month' : 'list';

        if (parameters.loading === target) return new Promise<Response>(() => {});

        if (parameters.failed === target && !failed) {
          failed = true;
          return new Response(null, { status: 503 });
        }

        return calendarPage(key, parameters.fixture);
      }

      if (key === 'trash/' || key === 'teas/?archived=true') {
        if (parameters.archiveState === 'empty') return wire.page(key, []);

        if (parameters.archiveState === 'error') return new Response(null, { status: 503 });

        if (parameters.archiveState === 'loading') return new Promise<Response>(() => {});
      }

      if (key === 'teas/9001/' && init?.method === 'PATCH') {
        if (parameters.archiveState === 'restoreError') return new Response(null, { status: 503 });

        responses['teas/?archived=true'] = [];
        responses['teas/'] = [...teas, archivedTea];
        return wire.restoredTea(archivedTea);
      }

      if (key === 'trash/purges/') return new Response(null, { status: 204 });

      if (key === 'tastings/1/state/') return wire.restoredTasting();

      return key in responses
        ? wire.page(key, responses[key])
        : new Response(null, { status: 404 });
    };

    await readSession();
    return () => {
      resetDiscovery();

      window.fetch = original;
    };
  },
  decorators: [
    (Story, ctx) => {
      const guest = ctx.name === 'Guest' || ctx.parameters.guest;
      const ignoreChanges = async () => false;

      const ignoreAction = async () => {};

      return (
        <SessionContext.Provider
          value={{
            user: guest ? null : member,
            offeredProviders: guest ? wire.guestProviders : [],
            failed: false,
            login: noop,
            logout: noop,
            refresh: noop,
          }}
        >
          <DraftContext.Provider
            value={{
              ready: ctx.parameters.draftReady !== false,
              draft: ctx.parameters.returning ? liveDraft : undefined,
              start: noop,
              resume: noop,
              edit: ignoreChanges,
              acknowledge: ignoreAction,
            }}
          >
            <Layout>
              <Story />
            </Layout>
          </DraftContext.Provider>
        </SessionContext.Provider>
      );
    },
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

export const RemoveLastFilter: Story = {
  render: () => <History compact />,
  play: async ({ canvas, canvasElement }) => {
    const chip = canvas.getByRole('button', {
      name: /^((Remove Type|Прибрати Тип) · Oolong|Odebrat položku „Druh · Oolong“)$/,
    });
    chip.focus();
    await userEvent.keyboard('{Enter}');
    await expect(chip).not.toBeInTheDocument();
    await expect(canvasElement.querySelector('.filters .pill')).toBeNull();
    await waitFor(() => expect(canvasElement.querySelector('.record .pill')).toBeTruthy());
  },
};

export const Loading: Story = { parameters: { loading: 'list' } };
export const Failure: Story = { parameters: { failed: 'list' } };

export const Comparison: Story = {
  render: () => <History comparisonMode />,
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('.record .pill')).toHaveLength(15);
    await expect(
      within(canvasElement).getAllByText(/^(Lemon|Лимон|Citron)$/).length,
    ).toBeGreaterThanOrEqual(3);
  },
};

export const Guest: Story = {
  render: () => <Home />,
  play: async ({ canvas }) => {
    await expect(await canvas.findByText(/^(Shino|Шіно|Šino)$/)).toBeVisible();
    await expect(canvas.getAllByRole('figure')[1]).toHaveTextContent(/Shino|Шіно|Šino/);
  },
};

export const GuestPhone: Story = {
  ...Guest,
  parameters: { guest: true },
  globals: { viewport: { value: 'phone' }, locale: 'ua' },
};

export const GuestProfile: Story = {
  parameters: { guest: true },
  render: () => <Home initialPose="profile" />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const honey = /^(Dark honey|Темний мед|Tmavý med)$/;
    const profiles = Array.from(canvasElement.querySelectorAll<HTMLElement>('[data-wheel]'));
    await expect(profiles).toHaveLength(3);

    await waitFor(() => {
      for (const profile of profiles) {
        expect(profile).toHaveAttribute('data-ready', '2d');
        expect(within(profile).getByText(honey, { selector: 'svg text' })).toBeVisible();
      }

      expect(canvasElement.querySelector('[data-wheel="shino"]')).toHaveAttribute(
        'data-surface',
        'painted-petals',
      );
    });

    const layers = profiles.flatMap((profile) => Array.from(profile.querySelectorAll('canvas')));
    await expect(layers).toHaveLength(3);

    for (const layer of layers) {
      const pixels = layer.getContext('2d')!.getImageData(0, 0, layer.width, layer.height).data;
      await expect(pixels.some((value, index) => index % 4 === 3 && value > 0)).toBe(true);
    }

    const initial = layers.map((layer) => layer.toDataURL());
    await userEvent.click(canvas.getByRole('button', { name: honey, pressed: true }));

    await waitFor(() => {
      layers.forEach((layer, index) => {
        expect(layer).toHaveAttribute('data-points', '30');
        expect(layer.toDataURL()).not.toBe(initial[index]);
      });
    });

    await userEvent.click(canvas.getByRole('button', { name: honey, pressed: false }));

    await waitFor(() => {
      for (const layer of layers) {
        expect(layer).toHaveAttribute('data-points', '38');
      }
    });
  },
};

export const GuestProfilePhone: Story = {
  ...GuestProfile,
  globals: { viewport: { value: 'phone' }, locale: 'ua' },
};

export const GuestEvolution: Story = {
  parameters: { guest: true },
  render: () => <Home initialPose="tower" />,
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('img', { name: /Ripple pools|Брижі|Kruhy na vodě/ }),
    ).toBeVisible();
  },
};

export const GuestPreparing: Story = {
  ...Guest,
  parameters: { guest: true, draftReady: false },
};

export const GuestReturning: Story = {
  ...GuestPhone,
  parameters: { guest: true, returning: true },
};

export const GuestSampleEdited: Story = {
  ...Guest,
  parameters: { guest: true },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const wheels = canvas.getAllByRole('figure');
    const label = /^(Dark honey|Темний мед|Tmavý med)$/;
    const note = await within(wheels[1]).findByRole('button', { name: label });
    const location = window.location.href;
    await userEvent.click(note);

    for (const wheel of wheels) {
      await expect(within(wheel).getByRole('button', { name: label })).toHaveAttribute(
        'aria-pressed',
        'false',
      );
    }

    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll('canvas[data-infusions="8"][data-points="30"]'),
      ).toHaveLength(3),
    );
    await expect(window.location.href).toBe(location);
  },
};

export const GuestSampleCleared: Story = {
  ...GuestPhone,
  play: async ({ canvasElement, userEvent }) => {
    const shortcuts = canvasElement.querySelector<HTMLElement>('[data-sample-notes]')!;
    const notes = within(shortcuts).getAllByRole('button', { pressed: true });
    await expect(notes).toHaveLength(3);

    for (const note of notes) {
      await userEvent.click(note);
      await expect(note).toHaveAttribute('aria-pressed', 'false');
    }
  },
};

export const Library: Story = {
  render: () => <Collection />,
  play: async ({ canvas }) => {
    await userEvent.click(
      (await canvas.findAllByRole('button', { name: /^(Edit|Редагувати|Upravit) / }))[0],
    );
  },
};

export const Bin: Story = {
  play: async ({ canvas, parameters }) => {
    await userEvent.click(
      canvas.getByRole('button', {
        name: /View deleted tastings|Переглянути видалені|Zobrazit smazané degustace/,
      }),
    );

    if (!parameters.archiveState) {
      await within(document.body).findByRole('button', {
        name: /^(Restore|Відновити|Obnovit) Spring Mist/,
      });
    }
  },
};

export const TeaList: Story = { render: () => <Collection /> };

export const TeaArchive: Story = {
  render: () => <Collection />,
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole('button', {
        name: /Show archived teas|Показати архівні|Zobrazit archivované čaje/,
      }),
    );
  },
};

export const TeaRestoreFailure: Story = {
  ...TeaArchive,
  parameters: { archiveState: 'restoreError' },
  play: async (context) => {
    await TeaArchive.play!(context);
    const drawer = within(document.body);
    await userEvent.click(
      await drawer.findByRole('button', { name: /^(Restore|Відновити|Obnovit) Osmanthus/ }),
    );
    await expect(await drawer.findByRole('alert')).toBeVisible();
  },
};

export const TeaArchiveFailure: Story = { ...TeaArchive, parameters: { archiveState: 'error' } };
export const TeaArchiveEmpty: Story = { ...TeaArchive, parameters: { archiveState: 'empty' } };
export const BinLoading: Story = { ...Bin, parameters: { archiveState: 'loading' } };
export const BinFailure: Story = { ...Bin, parameters: { archiveState: 'error' } };
export const BinEmpty: Story = { ...Bin, parameters: { archiveState: 'empty' } };

export const Drawer: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByLabelText(/Open menu|Відкрити меню|Otevřít nabídku/),
    );
    const drawer = await within(document.body).findByRole('navigation');
    await expect(drawer.querySelectorAll(':scope > a')).toHaveLength(2);
    await expect(drawer.querySelectorAll('[data-layout="drawer"] a')).toHaveLength(4);
    await expect(drawer.querySelector('[aria-current="page"]')).toHaveAttribute('href', '/');
  },
};

export const Profile: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByLabelText(/Profile menu|Меню профілю|Nabídka profilu/),
    );
    const menu = await within(document.body).findByRole('menu');
    const actions = within(menu).getAllByRole('menuitem');
    await expect(actions).toHaveLength(3);
    await expect(actions[0]).toHaveAttribute('href', '/account');
    await expect(actions[1]).toHaveAttribute('href', '/settings');
    await expect(actions[2]).toHaveAccessibleName(/Sign out|Вийти|Odhlásit se/);
  },
};

export const CzechGuest: Story = {
  globals: { locale: 'cs' },
  render: () => <Home />,
  parameters: { guest: true },
};
export const CzechHistory: Story = {
  globals: { locale: 'cs' },
  render: () => <Home />,
};
export const CzechEmpty: Story = { globals: { locale: 'cs' }, render: () => <History empty /> };

export const Calendar: Story = {
  render: () => <History calendar />,
  parameters: { fixture: 'journal' },
};
export const CalendarPhone: Story = {
  ...Calendar,
  globals: { viewport: { value: 'phone' }, locale: 'ua' },
};
export const CalendarPreview: Story = {
  ...Calendar,
  play: async ({ canvasElement }) => {
    const day = await within(canvasElement).findByRole('button', {
      name: /19.*3 (tastings|дегустації|degustace)/,
    });
    await userEvent.hover(day);
    await expect(await within(document.body).findByRole('tooltip')).toHaveTextContent(
      'Golden Buds',
    );
  },
};
export const CalendarSelected: Story = {
  ...CalendarPhone,
  play: async ({ canvasElement }) => {
    const day = await within(canvasElement).findByRole('button', {
      name: /19.*3 (tastings|дегустації|degustace)/,
    });
    await userEvent.click(day);
    await waitFor(() => expect(canvasElement.querySelectorAll('article')).toHaveLength(3));
  },
};
export const CalendarRetry: Story = {
  ...Calendar,
  parameters: { fixture: 'journal', failed: 'month' },
};
export const CalendarLoading: Story = {
  ...Calendar,
  parameters: { fixture: 'journal', loading: 'month' },
};
export const BusyMonth: Story = { ...Calendar, parameters: { fixture: 'busy' } };
export const EmptyMonth: Story = { ...Calendar, parameters: { fixture: 'empty' } };
export const SixWeeks: Story = {
  ...Calendar,
  play: async ({ canvasElement }) => {
    const previous = await within(canvasElement).findByRole('button', {
      name: /Previous month|Попередній місяць|Předchozí měsíc/,
    });
    await userEvent.click(previous);
    await expect(canvasElement.querySelectorAll('tbody tr')).toHaveLength(6);
  },
};

function AlbumPage({
  source = album.results,
  unavailable = false,
  untracked = false,
}: {
  source?: typeof album.results;
  unavailable?: boolean;
  untracked?: boolean;
}) {
  const { t } = useTranslation();
  const [query, apply] = useState<Filters>({});
  const clear = () => apply({});
  const matches = source.filter((record) => matchesFilters(record, query));
  const results = matches.map((entry, index) => {
    if (index !== 0) return entry;

    if (unavailable) return { ...entry, profile: { ...entry.profile, tree: null } };

    if (untracked) {
      const picks = entry.choices.map((choice) => choice.id);
      return {
        ...entry,
        rating: null,
        tea: { ...entry.tea, producer: '' },
        tracking: false,
        profile: { tree: entry.profile.tree, tracking: false, groups: [{ picks, fields: [] }] },
      };
    }

    return entry;
  });
  const [bin, openBin] = useState(false);
  const show = () => openBin(true);
  const hide = () => openBin(false);
  return (
    <main className={`paper listing ${listingStyles.paper} ${listingStyles.listing}`}>
      <MemberHeading start={noop} ready />
      <HistoryFilters query={query} data={album} types={calendarTypes} onApply={apply} />
      <HistoryResults
        data={{ ...album, results, total: results.length }}
        filtered={!!Object.keys(query).length}
        error={false}
        pending={false}
        clear={clear}
        start={noop}
      />
      <ArchiveButton open={bin} label={t('ui.viewTrash')} onOpen={show} />
      <ArchiveDrawer
        open={bin}
        title={t('ui.deletedTastings')}
        closeLabel={t('ui.close')}
        onClose={hide}
      >
        <Text>{t('ui.empty')}</Text>
      </ArchiveDrawer>
    </main>
  );
}

export const SquareAlbum: Story = {
  render: () => <AlbumPage />,
  play: async ({ canvasElement }) => {
    const first = await within(canvasElement).findByRole('link', { name: 'Spring Mist' });
    const card = first.closest('article');
    await waitFor(() =>
      expect(card?.querySelector('[data-points]')).toHaveAttribute('data-points', '23'),
    );
    await expect(card?.querySelectorAll('.pill')).toHaveLength(10);
    await expect(first).toHaveAttribute('href', '/tastings/1');
    await expect(card?.querySelector('button,[aria-haspopup]')).toBeNull();
  },
};
export const AlbumUntracked: Story = { render: () => <AlbumPage untracked /> };
export const AlbumUnavailable: Story = { render: () => <AlbumPage unavailable /> };

export const SquareMasonry: Story = { render: () => <AlbumPage source={tiles} /> };
