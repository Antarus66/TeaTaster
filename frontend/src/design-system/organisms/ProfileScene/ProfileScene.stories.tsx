import ProfilePanel from '@/design-system/organisms/ProfilePanel/ProfilePanel';
import w from '@/design-system/organisms/ProfileWorkspace/ProfileWorkspace.module.css';
import { traceGroups } from '@stories/profile/trace';
import { editionSample } from '@stories/tasting/wheelCatalog';
import { cupSamples } from '@stories/profile/glazedCup';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, waitFor } from 'storybook/test';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { FamilyDrawing } from '@/shared/models/wheel';
import type { ProfileEvent, ProfileState, Selection, View } from '@/shared/types/profile';

import { evolutionGuidance } from '@/design-system/labels/profile';
import { TabPanel, Tabs } from '@/design-system';
import ProfileScene from '@/design-system/organisms/ProfileScene/ProfileScene';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import type { TastingStyle } from '@/design-system/profile/styles/catalog';
import {
  flowingTree,
  minimalTree,
  infusions,
} from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import { openCupSamples, shinoData } from '@stories/profile/shino';
import { profileFixtures, profileState } from '@stories/profile/profileFixtures';

// Reference edit from the approved Sea of mist comparison.
const edited = {
  ...cupSamples.reference,
  groups: cupSamples.reference.groups.map((group, i) => {
    const intensities = { ...group.intensities };
    const jasmine = ([3, 2, 1, 2] as const)[i];

    if (jasmine) intensities.jasmine = jasmine;
    else delete intensities.jasmine;

    intensities.coffee = ([4, 5, 5, 4, 3, 2] as const)[i];
    intensities.moss = ([2, 3, 2, 4, 5, 5] as const)[i];
    return { ...group, picks: Object.keys(intensities), intensities };
  }),
};
const mistSamples = {
  ...cupSamples,
  edited,
  single: { ...cupSamples.reference, groups: [{ ...cupSamples.reference.groups[2], number: 1 }] },
};
const shinoCases = {
  ...openCupSamples,
  single: { ...shinoData, groups: shinoData.groups.slice(0, 1) },
  empty: { ...shinoData, groups: [] },
  session: {
    ...shinoData,
    tracking: false,
    groups: [{ ...shinoData.groups[0], number: undefined }],
  },
  missing: { ...shinoData, tree: null },
};
const minimalData = { tree: minimalTree, groups: infusions, tracking: true };
const flowingData = { ...minimalData, tree: flowingTree };
type Example = {
  mode?: 'live' | 'review';
  style?: TastingStyle;
  face?: FamilyDrawing;
  sample?: keyof typeof mistSamples;
  reviewPanel?: boolean;
  shinoCase?: keyof typeof shinoCases;
  traced?: boolean;
  fixture: keyof typeof profileFixtures;
  view: View;
  selection?: Selection;
  names?: boolean;
  infusions?: boolean;
};

function SceneExample({
  mode = 'review',
  style = 'classic',
  face,
  sample,
  traced,
  shinoCase,
  reviewPanel,
  fixture,
  view,
  selection = { kind: 'all' },
  names = true,
  infusions = true,
}: Example) {
  const { t } = useTranslation();
  const id = useId();
  const cupData = sample ? mistSamples[sample] : flowingData;
  const data = traced
    ? { tree: editionSample(style).tree, groups: traceGroups, tracking: true }
    : style === 'shino'
      ? shinoCase
        ? shinoCases[shinoCase]
        : shinoData
      : face || (style === 'lotus' && sample)
        ? cupData
        : style === 'minimalist'
          ? minimalData
          : profileFixtures[fixture];
  const [state, set] = useState<ProfileState>({
    ...profileState,
    view,
    selection,
    names,
    infusions,
  });
  const [rest, setRest] = useState<View | undefined>(view);
  const el = useRef<HTMLDivElement>(null);
  const [wheelRect, resize] = useState<DOMRectReadOnly>();

  useLayoutEffect(() => {
    const panel = el.current;

    if (!panel) return;

    const observer = new ResizeObserver(() => {
      const { left, top, width, height } = panel.getBoundingClientRect();
      const size = Math.min(width, height);
      resize(new DOMRectReadOnly(left + (width - size) / 2, top + (height - size) / 2, size, size));
    });
    observer.observe(panel);
    return () => observer.disconnect();
  }, []);

  const dispatch = (event: ProfileEvent) => {
    if (event.type === 'panel') set({ ...state, panel: event.panel });

    if (event.type === 'view') {
      setRest(undefined);
      set({ ...state, view: event.view });
    }

    if (event.type === 'names' || event.type === 'infusions' || event.type === 'mesh') {
      set({ ...state, [event.type]: !state[event.type] });
    }

    if (event.type === 'select') {
      const current = state.selection;
      const next = event.selection;
      const same =
        (next.kind === 'aroma' && current.kind === 'aroma' && current.id === next.id) ||
        (next.kind === 'group' && current.kind === 'group' && current.number === next.number);
      set({ ...state, selection: same ? { kind: 'all' } : next });
    }
  };

  const switchView = (view: View) => dispatch({ type: 'view', view });

  if (reviewPanel) {
    return (
      <AppearanceContext.Provider value={{ style, face }}>
        <main className={w.view} style={{ height: '100dvh' }}>
          <div className={w.projection}>
            <div className={w.scene}>
              <ProfileScene data={data} state={state} dispatch={dispatch} />
            </div>
            <div className={w.panel}>
              <ProfilePanel
                data={data}
                state={state}
                dispatch={dispatch}
                mode="review"
                title={traced ? 'Spring Mist' : 'Tieguanyin'}
              />
            </div>
          </div>
        </main>
      </AppearanceContext.Provider>
    );
  }

  const selections = data.groups.flatMap((g) => [...g.picks]);

  return (
    <AppearanceContext.Provider value={{ style, face }}>
      <main
        style={{
          ...(style === 'lotus' &&
            sample && {
              backgroundImage: 'var(--tt-paper-texture)',
              backgroundColor: 'var(--tt-color-paper)',
            }),
          display: 'grid',
          gridTemplateRows: 'auto minmax(0,1fr)',
          gridTemplateColumns: 'minmax(0,1fr)',
          width: 'min(100%,1024px)',
          height: 'min(100dvh,900px)',
          marginInline: 'auto',
          boxSizing: 'border-box',
          padding: 'var(--tt-space-8)',
          justifyItems: 'center',
        }}
      >
        <Tabs<View>
          id={id}
          placement="header"
          label={t('profile.view')}
          value={state.view}
          onChange={switchView}
          items={[
            { value: 'wheel', icon: 'wheel', label: t('profile.wheel') },
            { value: 'profile', icon: 'plan', label: t('profile.plan') },
            { value: 'tower', icon: 'tower', label: t('profile.tower') },
          ]}
        />
        <TabPanel
          ref={el}
          id={id}
          value={state.view}
          tabIndex={-1}
          style={{
            width: '100%',
            height: '100%',
            display: 'grid',
            placeItems: 'center',
            gridTemplateColumns: 'minmax(0,1fr)',
            gridTemplateRows: 'minmax(0,1fr)',
          }}
        >
          {data.tree && state.view === 'wheel' && rest === 'wheel' && wheelRect && (
            <AromaCircle
              width={wheelRect.width}
              aromaTree={data.tree}
              selected={selections}
              face={face}
              projection={!!face}
            />
          )}
          <ProfileScene
            mode={mode}
            guidance={evolutionGuidance(mode, data)}
            data={data}
            state={state}
            dispatch={dispatch}
            onRest={setRest}
            wheelRect={wheelRect}
          />
        </TabPanel>
      </main>
    </AppearanceContext.Provider>
  );
}

const meta = {
  title: 'Organisms/Profile scene',
  component: SceneExample,
  parameters: { layout: 'fullscreen' },
  args: { fixture: 'spring', view: 'tower', style: 'classic', names: true },
} satisfies Meta<typeof SceneExample>;

export default meta;
type Story = StoryObj<typeof meta>;
const phone = { viewport: { value: 'phone' }, locale: 'ua' };

export const Tower: Story = {
  play: async ({ canvas, userEvent }) => {
    const levels = await canvas.findByRole('group', { name: 'Infusion levels' });
    const all = levels.querySelector('button')!;
    await expect(all).toBeDisabled();
    await userEvent.click(levels.querySelector('[data-level="3"]')!);
    await expect(all).toBeEnabled();
    await userEvent.click(all);
    await expect(all).toBeDisabled();
    await expect(levels.querySelector('[aria-pressed="true"]')).toBeNull();
  },
};
export const FirstInfusion: Story = { args: { fixture: 'levels' } };

export const LiveSession: Story = { args: { mode: 'live', fixture: 'session' } };
export const LiveFirstInfusion: Story = { args: { mode: 'live', fixture: 'levels' } };
export const LiveSecondInfusion: Story = {
  args: { mode: 'live', fixture: 'oneAndTwo', selection: { kind: 'group', number: 2 } },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('[data-level="2"]')).toBeVisible());
    await expect(canvasElement.querySelector('[role="status"]')).toBeNull();
  },
};

export const ThirdInfusion: Story = {
  args: { view: 'profile', selection: { kind: 'group', number: 3 } },
};

export const Levels: Story = {
  args: { fixture: 'levels', view: 'profile' },
  play: async ({ canvasElement }) => {
    await waitFor(async () => {
      const stage = canvasElement.querySelector('[data-ready="2d"]');
      await expect(stage?.querySelectorAll('[data-ring="outer"]')).toHaveLength(120);
      await expect(stage).toHaveAttribute('data-points', '6');

      for (const id of ['0', '6', '9']) {
        await expect(stage?.querySelector('[data-id="' + id + '"] path')).toHaveAttribute(
          'd',
          /A995,995/,
        );
      }
    });
  },
};

export const Trace: Story = { args: { fixture: 'rated', selection: { kind: 'aroma', id: '0' } } };
export const NamesOnly: Story = { args: { infusions: false } };
export const InfusionsOnly: Story = { args: { names: false } };
export const Sparse: Story = { args: { fixture: 'sparse' } };
export const Session: Story = { args: { fixture: 'session' } };
export const Empty: Story = { args: { fixture: 'inner', view: 'profile' } };
export const MissingWheel: Story = { args: { fixture: 'unavailable' } };
export const Twenty: Story = { globals: phone, args: { fixture: 'many' } };
export const Phone: Story = { globals: phone };
export const Minimalist: Story = { args: { style: 'minimalist', view: 'wheel' } };
export const MinimalistProfile: Story = {
  args: { style: 'minimalist', view: 'profile' },
  globals: { locale: 'cs' },
};
export const MinimalistTower: Story = {
  args: { style: 'minimalist', view: 'tower' },
  globals: phone,
};
const checkFlowing: Story['play'] = async ({ canvasElement }) => {
  await waitFor(async () => {
    const stage = canvasElement.querySelector('[data-ready="2d"],[data-ready="3d"]');
    await expect(stage?.querySelector('svg[data-flowing=true]')).toBeInTheDocument();
    await expect(stage).toHaveAttribute('data-points', '40');
  });
};
export const FlowingHuesProfile: Story = {
  args: { style: 'minimalist', view: 'profile', face: 'flowing' },
  globals: { locale: 'cs' },
  play: checkFlowing,
};
export const FlowingHuesTower: Story = {
  args: { style: 'minimalist', view: 'tower', face: 'flowing' },
  globals: phone,
  play: checkFlowing,
};
export const LotusFolio: Story = { args: { style: 'lotus', view: 'wheel' } };
export const Petals: Story = {
  args: { style: 'lotus', view: 'profile', selection: { kind: 'group', number: 3 } },
};
export const OpenBlooms: Story = { args: { style: 'lotus', names: false } };
export const VeinedPaper: Story = {
  args: { style: 'lotus', sample: 'reference', names: false },
  play: async ({ canvasElement, args }) => {
    if (args.view === 'wheel') return;

    await waitFor(() =>
      expect(canvasElement.querySelector('[data-surface="veined-paper"]')).toBeVisible(),
    );
  },
};
export const InkCurrents: Story = { args: { style: 'brush', view: 'wheel' } };
export const Watercolor: Story = { args: { style: 'brush', view: 'profile' } };
export const BrushWakes: Story = { args: { style: 'brush', names: false } };
export const RipplePools: Story = { args: { style: 'ripple', names: false } };
export const RippleEvolution: Story = {
  args: { style: 'ripple', fixture: 'measured', view: 'tower', names: false },
  play: async ({ canvasElement }) => {
    await waitFor(async () => {
      const stage = canvasElement.querySelector('[data-ready="3d"]');
      await expect(stage).toHaveAttribute('data-points', '42');
      await expect(stage?.querySelector('[data-artwork="ripple"]')).toBeInTheDocument();
    });
  },
};
export const RippleEvolutionPhone: Story = { ...RippleEvolution, globals: phone };
export const RippleWheel: Story = { args: { style: 'ripple', view: 'wheel' } };
export const RippleInfusion: Story = {
  args: {
    style: 'ripple',
    view: 'profile',
    fixture: 'measured',
    selection: { kind: 'group', number: 3 },
  },
};
export const RippleOverlay: Story = {
  args: { style: 'ripple', view: 'profile', fixture: 'measured' },
};
export const RipplePhone: Story = { args: RippleInfusion.args, globals: phone };
export const RippleEmpty: Story = { args: { style: 'ripple', view: 'profile', fixture: 'empty' } };
export const MountainFan: Story = { args: { style: 'folds', view: 'wheel' } };
export const MountainFanTransition: Story = {
  args: MountainFan.args,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-artwork="mountain"]')).toBeInTheDocument(),
    );
    await userEvent.click(canvas.getAllByRole('tab')[1]);
    await waitFor(
      () => expect(canvasElement.querySelector('[data-ready="2d"]')).toBeInTheDocument(),
      { timeout: 5000 },
    );
  },
};
export const PaperFolds: Story = { args: { style: 'folds', names: false } };
export const LotusSession: Story = { args: { style: 'lotus', fixture: 'session' } };
export const SparseInk: Story = { args: { style: 'brush', fixture: 'sparse' } };
export const EmptyFan: Story = { args: { style: 'folds', fixture: 'inner' } };
export const Transition: Story = { args: { view: 'wheel' } };

const checkMountains: Story['play'] = async ({ canvasElement }) => {
  await waitFor(
    async () => {
      const stage = canvasElement.querySelector('[data-ready="2d"],[data-ready="3d"]');
      const disk = stage?.querySelector('svg[data-artwork="cloudy-mountains"]');
      await expect(disk?.querySelectorAll('image')).toHaveLength(1);
      const labels = Array.from(disk?.querySelectorAll('[data-ring=outer] > text') ?? []);
      await expect(labels).toHaveLength(128);
      await expect(labels.every((label) => getComputedStyle(label).opacity === '1')).toBe(true);
      await expect(disk?.querySelector('[role=button]')).toBeNull();
      await expect(stage).toHaveAttribute('data-points', '40');
    },
    { timeout: 10000 },
  );
};
export const CloudyMountainsProfile: Story = {
  args: { style: 'cloudy-mountains', view: 'profile', face: 'cloudy-mountains' },
  globals: { locale: 'cs' },
  play: checkMountains,
};
export const CloudyMountainsTower: Story = {
  args: { style: 'cloudy-mountains', view: 'tower', face: 'cloudy-mountains' },
  globals: phone,
  play: checkMountains,
};

const checkPetals: Story['play'] = async ({ canvasElement }) => {
  await waitFor(
    async () => {
      const stage = canvasElement.querySelector('[data-surface="painted-petals"]');
      await expect(stage).toHaveAttribute(
        'data-points',
        stage?.getAttribute('data-ready') === '2d' ? '8' : '43',
      );
    },
    { timeout: 10000 },
  );
};
export const ShinoProfile: Story = {
  args: { style: 'shino', view: 'profile', selection: { kind: 'group', number: 2 } },
  play: checkPetals,
};
export const ShinoTower: Story = {
  args: { style: 'shino', view: 'tower' },
  play: async ({ canvasElement }) => {
    await waitFor(
      () =>
        expect(canvasElement.querySelector('[data-surface="kiln-freckles"]')).toHaveAttribute(
          'data-points',
          '43',
        ),
      { timeout: 15000 },
    );
  },
};
const ceramic = { style: 'shino', view: 'tower' } as const;
export const KilnFreckles: Story = { args: { ...ceramic, reviewPanel: true } };
export const ShinoOpenCup: Story = {
  args: { ...ceramic, reviewPanel: true, shinoCase: 'oneSide' },
};
export const ShinoTurning: Story = {
  args: { ...ceramic, reviewPanel: true, shinoCase: 'turning' },
};
export const ShinoOneNote: Story = {
  args: { ...ceramic, reviewPanel: true, shinoCase: 'oneNote' },
};
export const ShinoTowerPhone: Story = { args: ceramic, globals: phone };
export const ShinoSingle: Story = { args: { ...ceramic, shinoCase: 'single', mode: 'live' } };
export const ShinoUntracked: Story = { args: { ...ceramic, shinoCase: 'session', mode: 'live' } };
export const ShinoEmpty: Story = {
  args: { ...ceramic, shinoCase: 'empty', mode: 'live' },
  play: async ({ canvasElement, args }) => {
    if (args.view !== 'tower') return;

    await waitFor(
      async () => {
        const saucer = canvasElement.querySelector(
          '[data-ready="3d"][data-surface="shino-saucer"]',
        );
        await expect(saucer).toHaveAttribute('data-points', '0');
        await expect(saucer?.querySelector('svg[data-artwork="shino"]')).not.toBeVisible();
      },
      { timeout: 15000 },
    );
  },
};
export const ShinoUnavailable: Story = { args: { ...ceramic, shinoCase: 'missing' } };
export const ShinoFocused: Story = {
  args: { ...ceramic, selection: { kind: 'group', number: 3 } },
};

const cup = { style: 'minimalist', face: 'flowing', sample: 'reference' } as const;
function verifyCup(view: '2d' | '3d', count: number): Story['play'] {
  return async ({ canvasElement }) => {
    await waitFor(
      () =>
        expect(canvasElement.querySelector('[data-ready="' + view + '"]')).toHaveAttribute(
          'data-points',
          String(count),
        ),
      { timeout: 10000 },
    );
  };
}
const mist = { style: 'cloudy-mountains', face: 'cloudy-mountains', sample: 'reference' } as const;
export const SeaOfMist: Story = { args: { ...mist, view: 'profile' }, play: verifyCup('2d', 39) };
export const SeaOfMistTower: Story = { args: mist, play: verifyCup('3d', 39) };
export const InkRim: Story = {
  name: 'Ink rim',
  args: { ...mist, names: false },
  play: verifyCup('3d', 39),
};
export const SingleInfusionMist: Story = {
  args: { ...mist, sample: 'single', names: false },
  play: verifyCup('3d', 8),
};
export const EditedMist: Story = {
  args: { ...mist, sample: 'edited', view: 'profile' },
  play: verifyCup('2d', 44),
};
export const EditedMistTower: Story = {
  args: { ...mist, sample: 'edited' },
  play: verifyCup('3d', 44),
};
export const DenseMist: Story = { args: { ...mist, sample: 'dense' }, globals: phone };
export const SparseMist: Story = { args: { ...mist, sample: 'sparse' }, play: verifyCup('3d', 12) };
export const EmptyMist: Story = {
  args: { ...mist, sample: 'empty', view: 'profile' },
  play: verifyCup('2d', 0),
};
export const SessionMist: Story = {
  args: { ...mist, sample: 'session' },
  play: verifyCup('3d', 5),
};
export const PearlTrails: Story = { args: { ...cup, view: 'profile' }, play: verifyCup('2d', 39) };
export const GlazeRibbons: Story = { args: cup, play: verifyCup('3d', 39) };
export const CupEmpty: Story = {
  args: { ...cup, sample: 'empty', view: 'profile' },
  play: verifyCup('2d', 0),
};
export const CupSession: Story = { args: { ...cup, sample: 'session' }, play: verifyCup('3d', 5) };
export const CupSparse: Story = { args: { ...cup, sample: 'sparse' }, play: verifyCup('3d', 12) };
export const CupDense: Story = {
  args: { ...cup, sample: 'dense' },
  globals: phone,
  play: verifyCup('3d', 129),
};
export const CupRecovery: Story = {
  args: cup,
  play: async ({ canvasElement, canvas }) => {
    await waitFor(() => expect(canvasElement.querySelector('[data-ready="3d"]')).toBeVisible(), {
      timeout: 10000,
    });
    const surface = canvasElement.querySelector('canvas[aria-hidden="true"]');
    await expect(surface).toBeInTheDocument();
    surface?.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
    await expect(await canvas.findByRole('alert')).toBeVisible();
  },
};

export const FineLines: Story = {
  args: { style: 'shino', traced: true, selection: { kind: 'aroma', id: 'moss' } },
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-ready="3d"]')).toHaveAttribute('data-links', '3'),
    );
  },
};

export const IronSeam: Story = {
  args: {
    style: 'shino',
    reviewPanel: true,
    names: false,
    infusions: false,
    selection: { kind: 'aroma', id: 'almond' },
  },
  play: async ({ canvasElement }) => {
    await waitFor(
      () =>
        expect(canvasElement.querySelector('[data-surface="kiln-freckles"]')).toHaveAttribute(
          'data-links',
          '3',
        ),
      { timeout: 15000 },
    );
  },
};

export const BeadedFall: Story = {
  args: {
    style: 'ripple',
    traced: true,
    reviewPanel: true,
    names: false,
    selection: { kind: 'aroma', id: 'jasmine' },
  },
};
