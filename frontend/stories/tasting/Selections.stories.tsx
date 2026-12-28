import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { AromaTree } from '@/shared/models/wheel';
import type { Draft } from '@/features/tasting/models/draft';

import { liveDraft, LiveFixture } from '@stories/tasting/LiveFixture';

const leaves = new AromaTree(liveDraft.wheel.root).leaves();

function crowded(counts: number[]) {
  const picks: Draft['picks'] = {};
  counts.forEach((count, index) => {
    for (let i = 0; i < count; i++) {
      const leaf = leaves[(index * 3 + i) % leaves.length];
      (picks[leaf.id] ??= []).push(index + 1);
    }
  });

  return picks;
}

const meta = {
  title: 'Pages/Selections',
  component: LiveFixture,
  parameters: { layout: 'fullscreen', nextjs: { router: { pathname: '/new-degustation' } } },
} satisfies Meta<typeof LiveFixture>;

export default meta;
type Story = StoryObj<typeof meta>;

export const RepeatedChoice: Story = {
  args: { draft: { ...liveDraft, picks: { lemon: [1, 2], rose: [1] } } },
};

export const SwitchInfusions: Story = {
  args: {
    draft: {
      ...liveDraft,
      picks: { lemon: [1, 2], rose: [1] },
      intensities: { 1: { lemon: 4 } },
    },
  },
  play: async ({ canvas, userEvent }) => {
    if (window.matchMedia('(max-width: 570px)').matches) {
      const disclosure = await canvas.findByRole('button', {
        name: /^(Infusion 1|Пролив 1|1\. nálev)$/,
        expanded: false,
      });
      await userEvent.click(disclosure);
    }

    const background = await canvas.findByRole('button', {
      name: /Switch to infusion 1|Перейти до проливу 1|Přejít na 1\. nálev/,
    });
    background.focus();
    await userEvent.keyboard('{Enter}');
    await canvas.findByText(/Infusion 1 · current|Пролив 1 · поточний|1\. nálev · aktuální/);
  },
};

export const MixedStrengths: Story = {
  args: {
    draft: { ...liveDraft, intensities: { 1: { lemon: 4 }, 2: { lemon: 2, jasmine: 5 } } },
  },
};

export const SessionStrength: Story = {
  args: {
    draft: { ...liveDraft, tracking: false, intensities: { 0: { lemon: 3 }, 1: { lemon: 5 } } },
  },
};

export const Unnumbered: Story = {
  args: { draft: { ...liveDraft, tracking: false, picks: { lemon: [] } } },
};

export const Workspace: Story = {
  args: { draft: { ...liveDraft, tea: undefined } },
  play: async ({ canvas }) => {
    (
      await canvas.findByRole('button', {
        name: /Save tasting|Зберегти дегустацію|Uložit degustaci/,
      })
    ).click();
    await canvas.findByRole('alert');
  },
};

export const Empty: Story = {
  args: { draft: { ...liveDraft, current: 1, picks: {}, tea: undefined, rating: undefined } },
};

export const Untracked: Story = {
  args: { draft: { ...liveDraft, tracking: false } },
};

export const Crowded: Story = {
  args: { draft: { ...liveDraft, current: 3, picks: crowded([4, 6, 8, 6, 4, 3]) } },
};

export const Overflow: Story = {
  args: { draft: { ...liveDraft, current: 20, picks: crowded(Array(20).fill(10)) } },
};

export const ProfileStrengths: Story = {
  args: {
    draft: {
      ...liveDraft,
      current: 1,
      picks: { lemon: [1], rose: [1], jasmine: [1], fig: [1], cherry: [1], 'light-honey': [1] },
      intensities: { 1: { lemon: 1, rose: 2, jasmine: 3, fig: 4, cherry: 5 } },
    },
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      await canvas.findByRole('tab', { name: /Taste profile|Профіль смаку|Chuťový profil/ }),
    );
    await canvas.findByRole('button', {
      name: /Light honey.*Intensity unset|Світлий мед.*Інтенсивність не вказано|Světlý med.*Intenzita není zadaná/,
    });
  },
};

export const UntrackedTower: Story = {
  args: {
    draft: { ...liveDraft, tracking: false, intensities: { 0: { lemon: 3 }, 1: { lemon: 5 } } },
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      await canvas.findByRole('tab', {
        name: /^(Taste evolution 3D|Розвиток смаку 3D|Vývoj chuti ve 3D)$/,
      }),
    );
    await canvas.findByRole('button', {
      name: /Lemon.*Intensity 3|Лимон.*Інтенсивність 3|Citron.*Intenzita 3/,
    });
  },
};
