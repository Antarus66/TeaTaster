import { shinoData } from '@stories/profile/shino';
import { fineLineWheels, traceGroups } from '@stories/profile/trace';
import { glazedCup } from '@stories/profile/glazedCup';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';

import { TermsNotice } from '@/design-system';
import { submission } from '@/features/tasting/models/draft';
import type { parameters } from '@/shared/models/tasting';
import type { Display } from '@/shared/types/tasting';
import { FEATURE_FLAGS, SessionContext } from '@/features/account';
import { LangControls, Layout, Privacy } from '@/features/shell';
import { OwnerReview } from '@/features/review';
import { PublicReview } from '@/features/sharing/components/PublicReview';

import { verifyWheelPaper } from '@stories/tasting/verifyWheelPaper';
import {
  catalog,
  citrusDraft,
  flowingDraft,
  liveDraft,
  mountainDraft,
  teaCeremony,
} from '@stories/tasting/LiveFixture';
import { comparison } from '@stories/review/springMist';
import { sharedEdition } from '@stories/review/editionResult';
import { longProfile, profileResult } from '@stories/profile/profileFixtures';
import { selected, historicalWheel as wheel } from '@stories/review/historicalWheel';

const spring: Display = {
  ...comparison,
  wheel,
  notes: 'Citrus on the first pour. A clean, lingering finish.',
  groups: [
    {
      number: 1,
      picks: ['0', '1'],
      temperature: 85,
      volume: 150,
      weight: 4,
      seconds: 30,
    },
    { number: 2, picks: ['0', '2'] },
  ],
};

const saved: Display = {
  ...spring,
  wheel: liveDraft.wheel,
  groups: submission({
    ...liveDraft,
    brewing: {
      1: { temperature: 80, seconds: 20 },
      2: { temperature: 85, volume: 150, weight: 4, seconds: 30 },
    },
  }).groups,
};

const noop = () => {};

function Review({
  result,
  shared,
  granted = false,
  stylesEnabled = true,
  archived,
  ready = true,
  withNotice = false,
  fail,
}: {
  result: Display;
  initialWheel?: keyof typeof catalog.editions;
  shared?: boolean;
  granted?: boolean;
  stylesEnabled?: boolean;
  archived?: boolean;
  ready?: boolean;
  withNotice?: boolean;
  fail?: boolean;
}) {
  const { t } = useTranslation();
  const [record, set] = useState(result);
  const [closed, close] = useState(false);
  const dismiss = () => close(true);

  if (shared) return <PublicReview language={<LangControls />} result={result} />;

  const trashResult = async () => {
    throw new Error(t('ui.fetchError'));
  };

  const updateResult = async (body: ReturnType<typeof parameters>) => {
    if (fail) throw new Error(t('ui.fetchError'));

    set({
      ...record,
      notes: body.notes,
      rating: body.rating,
      groups: record.groups.map((g, i) => ({ ...g, ...body.groups[i] })),
    });
  };

  return (
    <SessionContext.Provider
      value={{
        featureFlags: {
          [FEATURE_FLAGS.TEA_TASTER_PROBE]: false,
          [FEATURE_FLAGS.TASTING_STYLES]: stylesEnabled,
        },
        user: {
          id: '1',
          name: 'Pat',
          membership: granted
            ? {
                key: 'lover',
                name: 'Tea Lover',
                benefits: ['premium_wheels'],
                ends_at: null,
                fallback: null,
              }
            : { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
          premium_styles: granted,
          role: 'member',
          image: null,
        },
        failed: false,
        login: noop,
        logout: noop,
        refresh: noop,
      }}
    >
      <Layout tasting>
        <OwnerReview
          Privacy={Privacy}
          result={{
            ...record,
            id: 1,
            tea: { ...record.tea, archived_at: archived ? '2026-12-21' : null },
          }}
          ready={ready}
          again={noop}
          trash={trashResult}
          update={updateResult}
        />
        {withNotice && !closed && (
          <TermsNotice status="ready" version="1.0.2" onDismiss={dismiss} />
        )}
      </Layout>
    </SessionContext.Provider>
  );
}

const meta = {
  title: 'Pages/Review',
  component: Review,
  parameters: { layout: 'fullscreen' },
  args: { result: spring },
} satisfies Meta<typeof Review>;

export default meta;
type Story = StoryObj<typeof meta>;

function verify(index: number, ids: string[]): Story['play'] {
  return async ({ canvasElement }) => {
    const cards = canvasElement.querySelectorAll('.picks button[aria-pressed]');

    if (index) await userEvent.click(cards[index]);

    await waitFor(async () => {
      await expect(canvasElement.querySelector('.details')).not.toHaveTextContent('85 °C');

      if (ids.length < 4) await expect(cards[1]).toHaveTextContent('85 °C');

      await expect(cards[2]).not.toHaveTextContent('85 °C');
      await expect(cards[0].children).toHaveLength(1);
      await expect(cards[index]).toHaveAttribute('aria-pressed', 'true');
      const highlighted = canvasElement.querySelectorAll('[data-selected=true]');
      await expect(Array.from(highlighted, (el) => el.getAttribute('data-id')).sort()).toEqual(
        [...ids].sort(),
      );
      await expect(canvasElement.querySelectorAll('[data-ring]')).toHaveLength(142);
      await expect(canvasElement.querySelectorAll('textPath')).toHaveLength(36);
    });
  };
}

export const OneInfusion: Story = { play: verify(2, ['0', '2']) };
export const AllInfusions: Story = { play: verify(0, ['0', '1', '2']) };

export const SameTea: Story = {
  args: { result: { ...comparison, wheel } },
  play: verify(
    0,
    selected.map((_, i) => String(i)),
  ),
};

export const Public: Story = {
  args: { shared: true },
  play: ({ canvasElement }) => verifyWheelPaper(canvasElement, wheel.root),
};

export const Untracked: Story = {
  args: {
    result: {
      ...spring,
      tracking: false,
      groups: [{ picks: ['0', '1', '2'], seconds: 30 }],
    },
  },
};

export const Partial: Story = {
  args: {
    result: {
      ...spring,
      rating: null,
      notes: '',
      groups: [spring.groups[0], { number: 3, picks: ['0'], weight: 4 }],
    },
  },
};

export const MissingWheel: Story = {
  args: { result: { ...spring, wheel: { ...wheel, revision: 0 } } },
};

export const Narrow: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
};

export const NoMeasurements: Story = {
  args: { result: { ...comparison, wheel } },
};

export const PublicPartial: Story = { args: { ...Partial.args, shared: true } };

export const SavedInfusions: Story = {
  args: {
    result: {
      ...comparison,
      wheel,
      groups: comparison.groups.map((g, i) => ({
        ...g,
        ...(i === 0
          ? { temperature: 90, volume: 150, weight: 5, seconds: 30 }
          : i === 2
            ? { temperature: 95, seconds: 45 }
            : {}),
      })),
    },
  },
};

export const LongSharedTitle: Story = {
  args: {
    shared: true,
    result: {
      ...spring,
      tea: {
        ...spring.tea,
        name: 'Spring Mist · Весняний туман із гірської чайної плантації',
      },
    },
  },
  globals: { viewport: { value: 'phone' } },
};

export const TwentyGroups: Story = {
  args: {
    result: {
      ...spring,
      notes: 'Long note\n'.repeat(60),
      groups: Array.from({ length: 20 }, (_, i) => ({
        ...spring.groups[i % 2],
        number: i + 1,
      })),
    },
  },
};

export const SavedWorkspace: Story = { args: { result: saved } };

const rated: Display = {
  ...saved,
  groups: [
    { number: 1, picks: ['lemon', 'rose'], intensities: { lemon: 4, rose: 3 } },
    {
      number: 2,
      picks: ['lemon', 'jasmine', 'light-honey'],
      intensities: { lemon: 2, jasmine: 5 },
    },
  ],
};

export const AromaIntensity: Story = { args: { result: rated } };
export const SharedIntensity: Story = { args: { result: rated, shared: true } };

export const SessionIntensity: Story = {
  args: {
    result: {
      ...saved,
      tracking: false,
      groups: [{ picks: ['lemon', 'rose'], intensities: { lemon: 3 } }],
    },
  },
};

export const FilterAndReset: Story = {
  args: { result: saved },
  play: async ({ canvasElement }) => {
    const rows = canvasElement.querySelectorAll('.picks button[aria-pressed]');
    const ids = () =>
      Array.from(canvasElement.querySelectorAll('[data-selected=true]'), (e) =>
        e.getAttribute('data-id'),
      ).sort();
    await waitFor(() => expect(ids()).toEqual(Object.keys(liveDraft.picks).sort()));
    const rose = canvasElement.querySelector('[data-id="rose"] path');
    await expect(rose?.getAttribute('d')).toMatch(/A995,995/);
    const content = Array.from(rows, (row) => row.textContent);
    await userEvent.click(rows[2]);
    await waitFor(() =>
      expect(ids()).toEqual(['jasmine', 'lemon', 'light-honey', 'taste-velvety']),
    );
    await expect(rose?.getAttribute('d')).toMatch(/A980,980/);
    await userEvent.click(rows[0]);
    await waitFor(() => expect(ids()).toHaveLength(7));
    await expect(Array.from(rows, (row) => row.textContent)).toEqual(content);
  },
};

export const Archived: Story = { args: { result: saved, archived: true } };
export const CorrectionFailure: Story = { args: { result: saved, fail: true } };
export const PublicLoading: Story = { render: () => <PublicReview language={<LangControls />} /> };

export const PublicUnavailable: Story = {
  render: () => <PublicReview language={<LangControls />} result={null} />,
};

function projection(view: '2d' | '3d', third = false): Story['play'] {
  return async ({ canvas, canvasElement, userEvent }) => {
    if (third) {
      await userEvent.click(
        await canvas.findByRole('button', { name: /^((Infusion|Пролив) 3\b|3\. nálev)/ }),
      );
    }

    await userEvent.click(
      await canvas.findByRole('tab', {
        name:
          view === '2d'
            ? /Taste profile|Профіль смаку|Chuťový profil/
            : /^(Taste evolution 3D|Розвиток смаку 3D|Vývoj chuti ve 3D)$/,
      }),
    );

    if (third) {
      await userEvent.click(await canvas.findByRole('tab', { name: /Infusions|Проливи|Nálevy/ }));
      await expect(canvasElement.querySelector('[data-reveal=true]')).toHaveTextContent('89 °C');
    }

    await waitFor(
      () => expect(canvasElement.querySelector('[data-ready="' + view + '"]')).toBeVisible(),
      { timeout: 8000 },
    );
    await expect(canvas.queryByRole('slider')).toBeNull();
  };
}

export const SpringWheel: Story = {
  args: { result: profileResult },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('button', { name: /All infusions|Усі проливи|Všechny nálevy/ }),
    ).toHaveAttribute('aria-pressed', 'true');
  },
};

export const SpringProfile: Story = {
  args: { result: profileResult },
  play: projection('2d', true),
};

export const SpringTower: Story = {
  args: { result: profileResult },
  play: projection('3d'),
};

const inkCurrents: Display = {
  ...profileResult,
  wheel: {
    ...profileResult.wheel,
    edition: { key: 'brush', name: 'Ink currents', style: 'brush', artwork_version: 1 },
  },
};

export const WatercolorProfile: Story = {
  args: { result: inkCurrents },
  play: projection('2d'),
};

export const WatercolorTower: Story = {
  args: { result: inkCurrents },
  play: projection('3d'),
};

export const LongTower: Story = {
  args: { result: longProfile },
  play: projection('3d'),
};

export const SharedProfile: Story = {
  args: { result: spring, shared: true },
  globals: { viewport: { value: 'phone' }, locale: 'ua' },
  play: projection('2d'),
};

export const SharedTower: Story = {
  args: { result: profileResult, shared: true },
  play: projection('3d'),
};

export const PendingDraft: Story = { args: { result: profileResult, ready: false } };
export const SharedMissingWheel: Story = { args: { ...MissingWheel.args, shared: true } };

const ceremony: Display = {
  ...spring,
  wheel: teaCeremony.wheel,
  groups: submission(teaCeremony).groups,
  notes: teaCeremony.notes,
};
function pinned(style: string, name: string, drawing: string): Story {
  const edition = { key: style, name, style, artwork_version: 1 };
  return {
    args: { result: { ...saved, wheel: { ...liveDraft.wheel, edition } }, stylesEnabled: false },
    play: async ({ canvasElement }) => {
      await waitFor(() =>
        expect(canvasElement.querySelector('svg[data-artwork]')).toHaveAttribute(
          'data-artwork',
          drawing,
        ),
      );
      await expect(canvasElement.querySelector('[data-trigger=gallery]')).toBeNull();
      await expect(canvasElement.querySelector('[data-saved-wheel]')).toHaveAttribute(
        'data-saved-wheel',
        style,
      );
    },
  };
}

export const SavedLotus: Story = pinned('lotus', 'Lotus folio', 'lotus');
export const FormerPremium: Story = pinned('brush', 'Ink currents', 'ink');
export const SavedShino: Story = {
  args: {
    result: { ...saved, wheel: catalog.shino.wheel, groups: submission(catalog.shino).groups },
  },
};
export const SavedShinoPhone: Story = {
  ...SavedShino,
  globals: { viewport: { value: 'phone' }, locale: 'ua' },
};
export const SavedMinimalist: Story = {
  args: {
    result: { ...saved, wheel: catalog.draft.wheel, groups: submission(catalog.draft).groups },
  },
};
export const EmptyStyles: Story = { args: { result: { ...spring, groups: [] } } };
export const CzechReview: Story = { globals: { locale: 'cs' }, args: { result: ceremony } };
export const CzechPublic: Story = {
  globals: { locale: 'cs' },
  args: { result: ceremony, shared: true },
};

export const StylesOff: Story = {
  args: { result: profileResult, granted: true, stylesEnabled: false },
};

const citrusResult = {
  ...saved,
  wheel: citrusDraft.wheel,
  groups: submission(citrusDraft).groups,
};

export const SavedCitrus: Story = {
  globals: { viewport: { value: 'desktop' } },
  args: { result: citrusResult, stylesEnabled: false },
};

export const SharedCitrus: Story = {
  globals: { viewport: { value: 'phone' }, locale: 'cs' },
  args: {
    shared: true,
    result: {
      started_at: saved.started_at,
      tea: saved.tea,
      tracking: saved.tracking,
      rating: saved.rating,
      groups: citrusResult.groups,
      wheel: { root: citrusDraft.wheel.root, revision: 5 },
    },
  },
};

const flowingResult = {
  ...saved,
  wheel: flowingDraft.wheel,
  groups: submission(flowingDraft).groups,
};

export const FlowingHues: Story = {
  globals: { viewport: { value: 'desktop' } },
  args: { result: flowingResult },
};

export const SharedFlowingHues: Story = {
  globals: { viewport: { value: 'phone' }, locale: 'cs' },
  args: {
    shared: true,
    result: {
      started_at: saved.started_at,
      tea: saved.tea,
      tracking: saved.tracking,
      rating: saved.rating,
      groups: flowingResult.groups,
      wheel: { root: flowingDraft.wheel.root, revision: 3 },
    },
  },
};

const mountainResult = {
  ...saved,
  wheel: mountainDraft.wheel,
  groups: submission(mountainDraft).groups,
};

const sharedMountains = {
  shared: true,
  result: {
    started_at: mountainResult.started_at,
    tracking: mountainResult.tracking,
    rating: mountainResult.rating,
    tea: {
      name: mountainResult.tea.name,
      producer: mountainResult.tea.producer,
      type_name: mountainResult.tea.type_name,
      year: mountainResult.tea.year,
    },
    wheel: { root: mountainDraft.wheel.root, revision: 4 },
    groups: mountainResult.groups,
  },
};

export const CloudyMountains: Story = {
  args: { result: mountainResult },
  play: async ({ canvasElement, userEvent }) => {
    const wheel = () => canvasElement.querySelector('svg[data-artwork=cloudy-mountains]');
    await waitFor(() => expect(wheel()).toBeVisible());
    await expect(canvasElement.querySelector('[data-trigger=gallery]')).toBeNull();
    await expect(wheel()?.querySelector('[data-ring][role=button]')).toBeNull();
    const [all, first] = canvasElement.querySelectorAll('.picks button[aria-pressed]');
    await userEvent.click(first);
    await waitFor(() =>
      expect(wheel()?.querySelector('[data-id=sample-3-9][data-selected=true]')).toBeNull(),
    );
    await userEvent.click(all);
    await waitFor(() =>
      expect(wheel()?.querySelector('[data-id=sample-3-9][data-selected=true]')).toBeVisible(),
    );
  },
};

export const SharedCloudyMountains: Story = {
  globals: { viewport: { value: 'phone' }, locale: 'cs' },
  args: sharedMountains,
  play: async ({ canvasElement, userEvent }) => {
    const group = await waitFor(() => {
      const item = canvasElement.querySelector<SVGGElement>('[data-id="group-2-2"]');

      if (!item) throw Error('Waiting for Sweet blossoms');

      return item;
    });

    if (canvasElement.querySelector('[data-tier=note]')) {
      await expect(group).toHaveAttribute('role', 'img');
      await expect(canvasElement.querySelector('[data-family-browser]')).toBeNull();
      return;
    }

    await userEvent.click(group);
    await expect(
      canvasElement.querySelector('[data-family-browser] [aria-current=true]'),
    ).toBeVisible();
    await expect(
      canvasElement.querySelector(
        '[data-saved-wheel], [data-trigger=gallery], [data-family-browser] [data-strength-id], [data-tier=detail][role=button]',
      ),
    ).toBeNull();
  },
};

export const CloudyProfile: Story = { args: { result: mountainResult }, play: projection('2d') };
export const SharedCloudyTower: Story = { args: sharedMountains, play: projection('3d') };

export const CloudyMissingEdition: Story = {
  args: { result: { ...mountainResult, wheel: { ...mountainDraft.wheel, edition: undefined } } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('alert')).toBeVisible();
    await expect(canvas.getByRole('heading', { name: mountainResult.tea.name })).toBeVisible();
  },
};

export const UnavailableDrawing: Story = {
  args: {
    shared: true,
    result: {
      started_at: saved.started_at,
      tea: saved.tea,
      tracking: saved.tracking,
      rating: saved.rating,
      groups: flowingResult.groups,
      wheel: { root: flowingDraft.wheel.root, revision: 999 },
    },
  },
};

export const TermsUpdate: Story = { args: { result: saved, withNotice: true } };

const springCup = { ...profileResult, wheel: flowingDraft.wheel, groups: glazedCup.groups };

export const PearlTrails: Story = {
  args: { result: springCup },
  play: projection('2d'),
};

export const GlazeRibbons: Story = {
  args: { result: springCup },
  play: projection('3d'),
};

export const PublicGlazeRibbons: Story = {
  args: {
    shared: true,
    result: { ...springCup, wheel: { root: flowingDraft.wheel.root, revision: 3 } },
  },
  globals: { locale: 'ua', viewport: { value: 'phone' } },
  play: projection('3d'),
};

// Same six infusions, two separate immutable editions and no live catalog.
const lotus = { ...springCup, wheel: catalog.editions.lotus };
const originalLotus = {
  ...profileResult,
  wheel: {
    ...profileResult.wheel,
    id: 3,
    revision: 2,
    edition: { key: 'lotus', style: 'lotus', name: 'Lotus folio', artwork_version: 1 },
  },
};
export const CurrentLotus: Story = {
  args: { result: lotus },
  play: async ({ canvasElement }) => {
    const drawing = () => canvasElement.querySelector('[data-artwork=lotus]');
    await waitFor(() => expect(drawing()).toBeVisible());
    await expect(drawing()?.querySelectorAll('[data-ring=outer]')).toHaveLength(128);
    await expect(drawing()?.querySelector('[data-ring=taste], [data-ring=character]')).toBeNull();
  },
};
export const CurrentLotusProfile: Story = { args: { result: lotus }, play: projection('2d') };
export const CurrentLotusTower: Story = { args: { result: lotus }, play: projection('3d') };
export const PublicLotusTower: Story = {
  args: {
    shared: true,
    result: sharedEdition(lotus.wheel),
  },
  play: projection('3d'),
};
export const HistoricalLotusProfile: Story = {
  args: { result: originalLotus },
  play: projection('2d'),
};
export const HistoricalLotusTower: Story = {
  args: { result: originalLotus },
  play: projection('3d'),
};
export const LotusUnavailable: Story = {
  args: { result: { ...lotus, wheel: { ...lotus.wheel, revision: 3 } } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('alert')).toBeVisible();
  },
};

// Keep one pinned publication through full wheel, profile and evolution.
function illustrated(
  style: Exclude<keyof typeof catalog.editions, 'classic' | 'lotus'>,
  view?: '2d' | '3d',
  shared = false,
): Story {
  const wheel = catalog.editions[style];
  const result = shared ? sharedEdition(wheel) : { ...springCup, wheel };

  return {
    args: { result, shared, stylesEnabled: false },
    play: view && projection(view),
  };
}
export const CurrentInk: Story = illustrated('brush');
export const PublicInk: Story = illustrated('brush', undefined, true);
export const CurrentInkProfile: Story = illustrated('brush', '2d');
export const CurrentInkTower: Story = illustrated('brush', '3d');
export const PublicInkTower: Story = illustrated('brush', '3d', true);
export const CurrentRipple: Story = illustrated('ripple');
export const CurrentRippleProfile: Story = illustrated('ripple', '2d');
export const CurrentRippleTower: Story = illustrated('ripple', '3d');
export const PublicRippleTower: Story = illustrated('ripple', '3d', true);
export const CurrentFan: Story = illustrated('folds');
export const CurrentFanProfile: Story = illustrated('folds', '2d');
export const CurrentFanTower: Story = illustrated('folds', '3d');
export const PublicFanTower: Story = illustrated('folds', '3d', true);
export const CurrentShino: Story = illustrated('shino');
export const CurrentCitrus: Story = illustrated('citrus');
export const CurrentGlaze: Story = illustrated('minimalist');
export const CurrentCloudy: Story = illustrated('cloudy-mountains');

function followAroma(id: string, count: number): Story['play'] {
  return async ({ canvas, canvasElement, userEvent }) => {
    const tabs = await canvas.findAllByRole('tab');
    await userEvent.click(tabs[2]);
    await userEvent.selectOptions(await canvas.findByRole('combobox'), id);
    await waitFor(
      () =>
        expect(canvasElement.querySelector('[data-ready="3d"]')).toHaveAttribute(
          'data-links',
          String(count),
        ),
      { timeout: 8000 },
    );
  };
}

const traced = { ...springCup, wheel: catalog.editions.shino, groups: traceGroups };
export const FineLines: Story = {
  args: { result: traced, initialWheel: 'shino' },
  argTypes: { initialWheel: { control: 'select', options: fineLineWheels } },
  render: ({ initialWheel = 'shino', result, ...props }) => (
    <Review
      key={initialWheel}
      {...props}
      result={{ ...result, wheel: catalog.editions[initialWheel] }}
    />
  ),
  play: followAroma('moss', 3),
};
export const SharedIronSeam: Story = {
  args: { shared: true, result: { ...sharedEdition(traced.wheel), groups: shinoData.groups } },
  globals: { locale: 'ua', viewport: { value: 'phone' } },
  play: followAroma('almond', 3),
};

export const SharedFineLines: Story = {
  args: { shared: true, result: { ...sharedEdition(traced.wheel), groups: traceGroups } },
  globals: { locale: 'ua', viewport: { value: 'phone' } },
  play: followAroma('lemon', 2),
};

export const ProfileInfusionColumn: Story = {
  args: { result: springCup, initialWheel: 'shino' },
  render: ({ initialWheel = 'shino', result, ...props }) => (
    <Review
      key={initialWheel}
      {...props}
      result={{ ...result, wheel: catalog.editions[initialWheel] }}
    />
  ),
  play: projection('2d'),
};

export const SharedProfileInfusionColumn: Story = {
  args: { shared: true, result: sharedEdition(catalog.editions.shino) },
  globals: { locale: 'ua', viewport: { value: 'phone' } },
  play: projection('2d'),
};

export const LongProfileInfusionColumn: Story = {
  args: { result: longProfile },
  globals: { viewport: { value: 'phone' } },
  play: projection('2d'),
};
