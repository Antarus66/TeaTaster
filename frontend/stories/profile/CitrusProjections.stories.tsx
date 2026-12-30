import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, waitFor } from 'storybook/test';
import { citrusRevision } from '@/shared/models/wheel';
import type { Display, Group, Intensity } from '@/shared/types/tasting';
import { LangControls } from '@/features/shell';
import { PublicReview } from '@/features/sharing/components/PublicReview';
import { flowingTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';

// Both editions use this ordered preview vocabulary. Only public fields pass to
// the review, so the pinned revision must select the correct drawing on its own.
function infusion(
  number: number,
  intensities: Record<string, Intensity>,
  unset: string[] = [],
): Group {
  return { number, picks: [...Object.keys(intensities), ...unset], intensities };
}

const six = [
  infusion(1, { 'mown-grass': 4, jasmine: 5, bergamot: 4, 'light-honey': 2, 'sample-12-0': 3 }),
  infusion(2, {
    'mown-grass': 3,
    jasmine: 4,
    'sample-3-4': 5,
    'light-honey': 4,
    almond: 2,
    'sample-12-0': 2,
  }),
  infusion(3, {
    jasmine: 3,
    'sample-3-4': 4,
    'sample-4-8': 5,
    'light-honey': 5,
    almond: 4,
    'sample-8-4': 3,
  }),
  infusion(4, {
    'sample-3-4': 2,
    'sample-4-8': 4,
    'light-honey': 3,
    almond: 5,
    'sample-8-4': 4,
    sandal: 3,
  }),
  infusion(
    5,
    {
      'sample-4-8': 3,
      'light-honey': 2,
      'sample-8-4': 5,
      sandal: 4,
    },
    ['sample-12-0'],
  ),
  infusion(6, { 'mown-grass': 2, 'sample-4-8': 1, 'sample-8-4': 3, sandal: 5, 'sample-12-0': 5 }),
];

const mandarin = 'sample-3-4';
const readings: Record<string, Group[]> = {
  six,
  segments: [
    infusion(2, { [mandarin]: 5, jasmine: 2 }),
    infusion(3, { [mandarin]: 4 }),
    infusion(4, { [mandarin]: 2, jasmine: 5 }),
  ],
  changing: [
    infusion(1, { jasmine: 5, bergamot: 3, almond: 4, 'sample-12-0': 3 }),
    infusion(2, { [mandarin]: 5, 'sample-8-4': 4, sandal: 4 }),
    infusion(3, { jasmine: 3, 'light-honey': 5, almond: 3, 'sample-12-0': 5 }),
  ],
  gap: [
    infusion(1, { [mandarin]: 5 }),
    infusion(3, { [mandarin]: 3 }),
    infusion(20, { jasmine: 4 }),
  ],
  coincident: [infusion(1, { [mandarin]: 4 }), infusion(2, {}, [mandarin])],
  session: [{ picks: [mandarin, 'jasmine'], intensities: { jasmine: 5 } }],
  empty: [],
};

function OrangePeel({ sample }: { sample: string }) {
  const result: Display = {
    started_at: '2026-12-28T15:00:00Z',
    rating: null,
    tea: { name: 'Tieguanyin', type_name: '', year: null, producer: '' },
    wheel: { revision: citrusRevision, root: flowingTree.raw },
    groups: readings[sample],
    tracking: sample !== 'session',
  };

  return <PublicReview result={result} language={<LangControls />} />;
}

const meta = {
  title: 'Tea views/Citrus',
  id: 'templates-citrus',
  component: OrangePeel,
  parameters: { layout: 'fullscreen' },
  args: { sample: 'six' },
  argTypes: { sample: { options: Object.keys(readings), control: 'select' } },
} satisfies Meta<typeof OrangePeel>;
export default meta;
type Story = StoryObj<typeof meta>;
const phone = { viewport: { value: 'phone' }, locale: 'ua' };

function openView(
  view: '2d' | '3d',
  trace = false,
  enableMesh = false,
): NonNullable<Story['play']> {
  return async ({ canvas, canvasElement, userEvent, args }) => {
    const tabs = await canvas.findAllByRole('tab');
    await userEvent.click(tabs[view === '2d' ? 1 : 2]);
    await waitFor(
      () => expect(canvasElement.querySelector('[data-ready="' + view + '"]')).toBeVisible(),
      { timeout: 8000 },
    );
    const stage = canvasElement.querySelector('[data-ready]');
    await expect(stage?.querySelector('svg[data-artwork=citrus]')).toBeInTheDocument();

    if (args.sample === 'six') {
      await expect(stage).toHaveAttribute('data-points', '33');
      await expect(canvasElement.querySelectorAll('tbody tr[data-trace]')).toHaveLength(10);
    }

    if (view === '3d') {
      const mesh = await canvas.findByRole('checkbox', { name: /^(Mesh|Сітка|Síť)$/ });
      await expect(mesh).not.toBeChecked();

      if (enableMesh) await userEvent.click(mesh);
    }

    if (trace) {
      await userEvent.selectOptions(await canvas.findByRole('combobox'), mandarin);
      await waitFor(() =>
        expect(canvasElement.querySelectorAll('tr[data-trace=true] td button')).toHaveLength(3),
      );
    }
  };
}

export const OrangePeelProfile: Story = { name: 'Orange peel profile', play: openView('2d') };
export const OrangePeel3D: Story = { name: 'Orange peel 3D', play: openView('3d') };
export const MeshCheckbox: Story = {
  name: 'Mesh checkbox',
  play: async (context) => {
    await openView('3d')(context);
    const mesh = context.canvas.getByRole('checkbox', { name: /^(Mesh|Сітка|Síť)$/ });
    const label = mesh.closest('label')!;
    const toolbar = mesh.closest('[role="group"]')!;
    await expect(label.getBoundingClientRect().right).toBeCloseTo(
      toolbar.getBoundingClientRect().right,
      0,
    );
    await context.userEvent.click(label);
    await expect(mesh).toBeChecked();
    await context.userEvent.keyboard(' ');
    await expect(mesh).not.toBeChecked();
  },
};
export const MandarinPhone: Story = { globals: phone, play: openView('3d', true) };
export const MandarinProfile: Story = { globals: { locale: 'cs' }, play: openView('2d', true) };
export const IndividualSegments: Story = { args: { sample: 'segments' }, play: openView('2d') };
export const SegmentMesh: Story = {
  args: { sample: 'segments' },
  play: openView('3d', true, true),
};
export const ChangingAromas: Story = { args: { sample: 'changing' }, play: openView('3d') };
export const InfusionGaps: Story = { args: { sample: 'gap' }, play: openView('3d') };
export const SameRadius: Story = { args: { sample: 'coincident' }, play: openView('2d') };
export const Untracked: Story = {
  args: { sample: 'session' },
  globals: phone,
  play: openView('3d'),
};
export const Empty: Story = { args: { sample: 'empty' }, play: openView('2d') };
