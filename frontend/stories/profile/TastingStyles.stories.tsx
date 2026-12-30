import { traceGroups } from '@stories/profile/trace';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { glazedCup } from '@stories/profile/glazedCup';
import { profileDraft, profileResult } from '@stories/profile/profileFixtures';
import {
  LiveFixture,
  catalog,
  liveDraft,
  flowingDraft,
  mountainDraft,
} from '@stories/tasting/LiveFixture';

const meta = {
  title: 'Pages/Tasting wheels',
  component: LiveFixture,
  parameters: { layout: 'fullscreen' },
  args: { draft: catalog.standard },
} satisfies Meta<typeof LiveFixture>;

export default meta;
type Story = StoryObj<typeof meta>;

async function open(canvas: HTMLElement, granted = false) {
  const action = await waitFor(() => {
    const trigger = canvas.querySelector<HTMLButtonElement>('[data-trigger=gallery]');

    if (!trigger) throw new Error('Missing wheel action');

    return trigger;
  });
  await userEvent.click(action);
  const dialog = await within(document.body).findByRole('dialog');
  const choices = Object.values(catalog.editions);
  const selectable = choices.filter((option) => granted || !option.edition.premium);
  await expect(dialog.querySelectorAll('[data-choose]')).toHaveLength(selectable.length);
  await expect(dialog.querySelectorAll('[data-style]')).toHaveLength(choices.length);
  return dialog;
}

function apply(style: string, undo = false): Story['play'] {
  return async ({ canvasElement }) => {
    const dialog = await open(canvasElement, true);
    const option = dialog.querySelector<HTMLButtonElement>('[data-style=' + style + ']');

    if (!option) throw new Error('Missing wheel');

    await userEvent.click(option);
    const drawing = () => canvasElement.querySelector('svg[data-artwork]');
    await waitFor(() => expect(drawing()).toHaveAttribute('data-artwork', style));

    if (style !== 'minimalist') return;

    const restore = await waitFor(() => {
      const button = canvasElement.querySelector<HTMLButtonElement>('[data-undo]');

      if (!button) throw new Error('Missing restore action');

      return button;
    });

    if (undo) {
      await userEvent.click(restore);
      await waitFor(() => expect(drawing()).toHaveAttribute('data-artwork', 'classic'));
      await expect(canvasElement.querySelector('[data-missing]')).toBeNull();
    }
  };
}

export const Free: Story = {};
export const Guest: Story = { args: { draft: { ...catalog.standard, owner: 'guest' } } };
export const Desktop: Story = {
  play: async ({ canvasElement }) => {
    await open(canvasElement);
  },
};
export const Phone: Story = {
  globals: { locale: 'ua', viewport: { value: 'phone' } },
  play: Desktop.play,
};
export const InkRimPreview: Story = {
  args: { granted: true, draft: mountainDraft },
  play: async ({ canvasElement }) => {
    const dialog = await open(canvasElement, true);
    const preview = dialog.querySelector<HTMLElement>('[data-preview=cloudy-mountains]');

    if (!preview) throw new Error('Missing Cloudy Mountains preview');

    preview.closest('button')?.scrollIntoView({ block: 'center' });

    if (preview.clientWidth) await userEvent.hover(preview);
  },
};
export const CloudyMountains: Story = {
  args: { draft: flowingDraft, granted: true },
  play: apply('cloudy-mountains'),
};
export const LotusFolio: Story = { args: { granted: true }, play: apply('lotus') };
export const LegacyDraft: Story = {
  args: { draft: liveDraft, granted: true },
  play: apply('lotus'),
};
export const RemovedAromas: Story = {
  args: { draft: catalog.room, granted: true },
  play: apply('minimalist'),
};
export const Restore: Story = {
  args: { draft: catalog.room, granted: true },
  globals: { locale: 'ua' },
  play: apply('minimalist', true),
};
export const PreviewOnly: Story = {
  args: { granted: true, premiumEnabled: false },
  play: async ({ canvasElement }) => {
    const dialog = await open(canvasElement);
    const button = dialog.querySelector<HTMLButtonElement>('[data-style=brush]');

    if (!button) throw new Error('Missing sample');

    await userEvent.click(button);
    await waitFor(() => expect(dialog.querySelector('[data-print=brush]')).toBeVisible());
    await waitFor(() => expect(dialog.parentElement).toHaveStyle({ opacity: '1' }));
  },
};
function applyVisual(style: string, artwork: string): NonNullable<Story['play']> {
  return async ({ canvasElement }) => {
    const dialog = await open(canvasElement, true);
    const button = dialog.querySelector<HTMLButtonElement>('[data-style=' + style + ']');

    if (!button) throw new Error('Missing premium wheel');

    await userEvent.click(button);
    await waitFor(() =>
      expect(canvasElement.querySelector('svg[data-artwork=' + artwork + ']')).toBeVisible(),
    );
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
  };
}
export const CloudyMountainsLivePreview: Story = {
  args: { granted: true, draft: mountainDraft },
  play: async (context) => {
    await applyVisual('brush', 'ink')(context);
    await apply('cloudy-mountains')?.(context);
    await expect(
      context.canvasElement.querySelector('[data-artwork=cloudy-mountains] image'),
    ).toBeVisible();
  },
};

const spring = profileDraft({ ...profileResult, groups: glazedCup.groups });
export const BrushWakes: Story = {
  args: {
    granted: true,
    draft: {
      ...spring,
      wheel: {
        ...catalog.editions.shino,
        alternatives: catalog.room.wheel.alternatives,
        previews: [],
      },
    },
  },
  play: async (context) => {
    await applyVisual('brush', 'ink')(context);
    const { canvasElement } = context;
    const tabs = canvasElement.querySelectorAll<HTMLButtonElement>('header [role="tab"]');

    for (const [index, view] of ['2d', '3d'].entries()) {
      await userEvent.click(tabs[index + 1]);
      await waitFor(
        () => expect(canvasElement.querySelector('[data-ready="' + view + '"]')).toBeVisible(),
        { timeout: 8000 },
      );
    }

    await expect(canvasElement.querySelector('[data-level="3"]')).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  },
};
export const RipplePools: Story = {
  args: { granted: true },
  play: applyVisual('ripple', 'ripple'),
};
export const PaperFoldsPhone: Story = {
  args: { granted: true },
  globals: Phone.globals,
  play: applyVisual('folds', 'mountain'),
};
export const FailedRefresh: Story = { args: { granted: true, sessionFailed: true } };
export const StylesOff: Story = { args: { granted: true, stylesEnabled: false } };

export const Reordered: Story = {
  args: { draft: mountainDraft, reordered: true },
  play: async ({ canvasElement }) => {
    const dialog = await open(canvasElement);
    const cards = Array.from(dialog.querySelectorAll('[data-style]'), (card) =>
      card.getAttribute('data-style'),
    );
    await expect(cards).toEqual([
      'citrus',
      'shino',
      'classic',
      'cloudy-mountains',
      'ripple',
      'lotus',
      'brush',
      'minimalist',
      'folds',
    ]);
    await expect(dialog.querySelector('[aria-pressed=true]')).toHaveAttribute(
      'data-choose',
      'cloudy-mountains',
    );
  },
};
export const ReorderedPhone: Story = {
  ...Reordered,
  globals: { locale: 'ua', viewport: { value: 'phone' } },
};

export const LockedLotus: Story = {
  play: async ({ canvasElement, userEvent }) => {
    const dialog = await open(canvasElement);
    const button = dialog.querySelector<HTMLButtonElement>('[data-style=lotus]');

    if (!button) throw Error('Missing published Lotus sample');

    await userEvent.click(button);
    await waitFor(() => expect(dialog.querySelector('[data-artwork=lotus]')).toBeVisible());
    await expect(dialog.querySelector('[data-choose]')).toBeNull();
    await expect(dialog.querySelector('[data-ring=taste], [data-ring=character]')).toBeNull();
  },
};

export const FineLines: Story = {
  args: {
    draft: {
      ...profileDraft({ ...profileResult, groups: traceGroups }),
      wheel: catalog.editions.shino,
    },
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const tabs = await canvas.findAllByRole('tab');
    await userEvent.click(tabs[2]);
    const selector = await waitFor(() => {
      const field = canvasElement.querySelector<HTMLSelectElement>(
        'select:has(option[value=moss])',
      );

      if (!field) throw Error('Missing aroma selector');

      return field;
    });

    for (const [id, count] of [
      ['jasmine', '5'],
      ['coffee', '0'],
      ['lemon', '2'],
      ['moss', '3'],
    ]) {
      await userEvent.selectOptions(selector, id);
      await waitFor(
        () =>
          expect(canvasElement.querySelector('[data-ready="3d"]')).toHaveAttribute(
            'data-links',
            count,
          ),
        { timeout: 8000 },
      );
    }
  },
};
