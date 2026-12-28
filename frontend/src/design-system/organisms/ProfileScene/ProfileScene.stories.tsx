import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, waitFor } from 'storybook/test';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { FamilyDrawing } from '@/shared/models/wheel';
import type { ProfileEvent, ProfileState, Selection, View } from '@/shared/types/profile';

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
import { profileFixtures, profileState } from '@stories/profile/profileFixtures';

const minimalData = { tree: minimalTree, groups: infusions, tracking: true };
const flowingData = { ...minimalData, tree: flowingTree };
type Example = {
  style?: TastingStyle;
  face?: FamilyDrawing;
  fixture: keyof typeof profileFixtures;
  view: View;
  selection?: Selection;
  names?: boolean;
  infusions?: boolean;
};

function SceneExample({
  style = 'classic',
  face,
  fixture,
  view,
  selection = { kind: 'all' },
  names = true,
  infusions = true,
}: Example) {
  const { t } = useTranslation();
  const id = useId();
  const data = face ? flowingData : style === 'minimalist' ? minimalData : profileFixtures[fixture];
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
    const panel = el.current!;
    const observer = new ResizeObserver(() => {
      const { left, top, width, height } = panel.getBoundingClientRect();
      const size = Math.min(width, height);
      resize(new DOMRectReadOnly(left + (width - size) / 2, top + (height - size) / 2, size, size));
    });
    observer.observe(panel);
    return () => observer.disconnect();
  }, []);

  const dispatch = (event: ProfileEvent) => {
    if (event.type === 'view') {
      setRest(undefined);
      set({ ...state, view: event.view });
    }

    if (event.type === 'names' || event.type === 'infusions') {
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

  const selections = data.groups.flatMap((g) => [...g.picks]);

  return (
    <AppearanceContext.Provider value={{ style, face }}>
      <main
        style={{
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

export const Tower: Story = {};
export const FirstInfusion: Story = { args: { fixture: 'levels' } };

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
    await expect(stage).toHaveAttribute('data-points', '32');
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
export const InkCurrents: Story = { args: { style: 'brush', view: 'wheel' } };
export const BrushWakes: Story = { args: { style: 'brush', names: false } };
export const RipplePools: Story = { args: { style: 'ripple', names: false } };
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
  await waitFor(async () => {
    const stage = canvasElement.querySelector('[data-ready="2d"],[data-ready="3d"]');
    const disk = stage?.querySelector('svg[data-artwork="cloudy-mountains"]');
    await expect(disk?.querySelectorAll('image')).toHaveLength(1);
    await expect(disk?.querySelectorAll('[data-ring=outer]')).toHaveLength(136);
    await expect(disk?.querySelector('[role=button]')).toBeNull();
    await expect(stage).toHaveAttribute('data-points', '32');
  });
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
