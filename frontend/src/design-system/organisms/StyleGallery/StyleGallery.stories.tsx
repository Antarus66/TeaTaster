import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, waitFor, within } from 'storybook/test';
import { useState } from 'react';
import { designs } from '@/design-system/wheels';
import { StyleGallery } from '@/design-system/organisms/StyleGallery/StyleGallery';
import type { WheelOption, WheelPreviewKey } from '@/shared/types/wheel';

const citrus: WheelOption = {
  id: 7,
  key: 'citrus',
  name: 'Citrus',
  style: 'citrus',
  artwork_version: 1,
};
const options: WheelOption[] = [
  { id: 5, key: 'shino', name: 'Shino', style: 'shino', artwork_version: 1 },
  { id: 4, key: 'minimal', name: 'Glazed Cup', style: 'minimalist', artwork_version: 2 },
  { id: 1, key: 'room', name: 'Tea Room', style: 'classic', artwork_version: 1 },
  { id: 2, key: 'lotus', name: 'Lotus folio', style: 'lotus', artwork_version: 1 },
  {
    id: 6,
    key: 'cloudy-mountains',
    name: 'Cloudy Mountains',
    style: 'cloudy-mountains',
    artwork_version: 1,
  },
  citrus,
];

type GalleryProps = {
  premiumOrder?: string[];
  active?: WheelOption;
  granted?: boolean;
  previews?: WheelPreviewKey[];
  choices?: WheelOption[];
};

function Gallery({ granted, previews, premiumOrder, choices = options, active }: GalleryProps) {
  const [edition, choose] = useState(active ?? choices[0]);
  const [current, select] = useState<WheelPreviewKey>();
  const liveStyle = granted ? { current, choose: select } : undefined;
  return (
    <StyleGallery
      liveStyle={liveStyle}
      edition={edition}
      picker={{ activeId: edition.id, options: choices, choose, previews, premiumOrder }}
    />
  );
}
const meta = { title: 'Organisms/Style gallery', component: Gallery } satisfies Meta<
  typeof Gallery
>;
export default meta;
type Story = StoryObj<typeof meta>;
const phone = { viewport: { value: 'phone' }, locale: 'ua' };
const open: Story['play'] = async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole('button'));
  await within(document.body).findByRole('dialog');
};
const citrusOptions = [citrus, ...options.filter((option) => option !== citrus)];
const showCitrus: Story['play'] = async (context) => {
  await open(context);
  const dialog = await within(document.body).findByRole('dialog');
  const tile = dialog.querySelector('[data-choose=citrus]');
  await expect(tile).toHaveAttribute('aria-pressed', 'true');
  const { locale } = context.globals;
  await expect(tile).toHaveTextContent(locale === 'ua' ? 'Цитрус' : 'Citrus');
  const shino = locale === 'ua' ? 'Шіно' : locale === 'cs' ? 'Šino' : 'Shino';
  await expect(dialog.querySelector('[data-choose=shino]')).toHaveTextContent(shino);
  await waitFor(async () => {
    await expect(tile?.querySelector('svg[data-artwork=citrus]')).toBeVisible();
  });
};
export const Citrus: Story = { args: { choices: citrusOptions }, play: showCitrus };
export const CitrusCzech: Story = { ...Citrus, globals: { locale: 'cs' } };
export const CitrusPhone: Story = {
  args: { choices: citrusOptions },
  globals: phone,
  play: showCitrus,
};
export const Free: Story = { play: open };
export const WithoutTeaRoom: Story = {
  args: { choices: options.filter((option) => option.key !== 'room') },
  play: async (context) => {
    await open(context);
    const dialog = await within(document.body).findByRole('dialog');
    await expect(dialog.querySelectorAll('[data-choose]')).toHaveLength(3);
    await expect(dialog).toHaveTextContent('Glazed Cup');
    await expect(dialog.querySelector('[data-style=lotus]')).toBeVisible();
    await expect(dialog).not.toHaveTextContent(/Tea Room|T room|Minimalist/i);
  },
};
const openFlowing: Story['play'] = async (context) => {
  await open(context);
  const dialog = await within(document.body).findByRole('dialog');
  const tiles = dialog.querySelectorAll('[data-style=minimalist]');
  await expect(tiles).toHaveLength(1);
  await expect(tiles[0]).not.toHaveAttribute('data-choose');
  await expect(tiles[0]).toHaveTextContent('128');
  await expect(tiles[0]).toHaveTextContent('Glazed Cup');
  await expect(dialog.querySelector('[data-choose=room]')).toHaveTextContent('Tea Room');
  await waitFor(async () => {
    await expect(tiles[0].querySelector('svg[data-flowing=true]')).toBeVisible();
  });
};
export const FlowingHues: Story = { play: openFlowing };
export const FlowingHuesPhone: Story = {
  globals: phone,
  play: openFlowing,
};
export const FlowingHuesCzech: Story = {
  globals: { locale: 'cs' },
  play: openFlowing,
};
export const SelectLotus: Story = {
  args: { granted: true },
  play: async (context) => {
    await open(context);
    const dialog = await within(document.body).findByRole('dialog');
    await context.userEvent.click(within(dialog).getByRole('button', { name: /Lotus folio/ }));
    await expect(
      await context.canvas.findByRole('button', { name: /Wheel: Lotus folio/ }),
    ).toBeVisible();
  },
};
export const Phone: Story = { globals: phone, play: open };
const preview: Story['play'] = async (context) => {
  await open(context);
  const dialog = await within(document.body).findByRole('dialog');
  await context.userEvent.click(dialog.querySelector<HTMLButtonElement>('[data-style=brush]')!);
  await expect(within(dialog).getByRole('tab', { name: 'Full wheel' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
};
export const Sample: Story = { play: preview };
export const RipplePools: Story = {
  play: async (context) => {
    await open(context);
    const dialog = await within(document.body).findByRole('dialog');
    await context.userEvent.click(dialog.querySelector<HTMLButtonElement>('[data-style=ripple]')!);
    await context.userEvent.click(dialog.querySelector<HTMLButtonElement>('[id$="-tab-profile"]')!);
    await expect(within(dialog).getByRole('tab', { name: 'Taste profile' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  },
};
export const MountainFanWheel: Story = {
  play: async (context) => {
    await open(context);
    const dialog = await within(document.body).findByRole('dialog');
    await context.userEvent.click(dialog.querySelector<HTMLButtonElement>('[data-style=folds]')!);
    await context.userEvent.click(dialog.querySelector<HTMLButtonElement>('[id$="-tab-wheel"]')!);
    await expect(within(dialog).getByRole('tab', { name: 'Full wheel' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  },
};
export const CzechSample: Story = { play: preview, globals: { ...phone, locale: 'cs' } };
export const NoPremium: Story = {
  args: { previews: [], choices: options.filter((o) => ['room', 'shino'].includes(o.key)) },
  play: open,
};
export const SinglePreview: Story = { args: { previews: ['brush'] }, play: preview };

export const OneFree: Story = { args: { choices: [options[4]] }, play: open };
export const TwoFree: Story = { args: { choices: [options[0], options[4]] }, play: open };
export const CloudyMountains: Story = {
  play: async (context) => {
    await open(context);
    const dialog = await within(document.body).findByRole('dialog');
    const card = within(dialog).getByRole('button', { name: /Cloudy Mountains/ });
    await expect(dialog.querySelectorAll('[data-choose]')).toHaveLength(4);
    await waitFor(async () =>
      expect(card.querySelector('svg[data-artwork=cloudy-mountains] image')).toBeVisible(),
    );
    await expect(card.querySelector('[data-tier=family] text')).toBeVisible();
    await expect(card.querySelector('[data-tier=group] text')).toBeVisible();
    await expect(card.querySelector('[data-tier=note] text')).toBeVisible();
    card.focus();
    await context.userEvent.keyboard('{Enter}');
    await waitFor(async () =>
      expect(context.canvas.getByRole('button', { name: /Wheel: Cloudy Mountains/ })).toHaveFocus(),
    );
  },
};
export const Granted: Story = {
  args: { granted: true },
  play: async (context) => {
    await open(context);
    const dialog = await within(document.body).findByRole('dialog');
    await context.userEvent.click(within(dialog).getByRole('button', { name: /Brush wakes/ }));
    await expect(
      await context.canvas.findByRole('button', { name: /Wheel: Brush wakes/ }),
    ).toBeVisible();
  },
};
export const GrantedPhone: Story = { args: { granted: true }, globals: phone, play: open };

export const Reordered: Story = {
  args: {
    choices: [citrus, options[3], options[0], options[1], options[4]],
    active: options[4],
    premiumOrder: ['ripple', 'lotus', 'brush', 'minimal', 'folds'],
    previews: ['ripple', 'brush', 'folds'],
  },
  play: async (context) => {
    await open(context);
    const dialog = await within(document.body).findByRole('dialog');
    await expect(dialog.querySelector('[data-choose]')).toHaveAttribute('data-choose', 'citrus');
    await expect(
      Array.from(dialog.querySelectorAll('[data-style]'), (card) =>
        card.getAttribute('data-style'),
      ),
    ).toEqual([
      'citrus',
      'shino',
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
    await context.userEvent.click(dialog.querySelector<HTMLButtonElement>('[data-style=ripple]')!);
    await expect(dialog.querySelector('[data-print]')).toHaveAttribute('data-print', 'ripple');
    await context.userEvent.click(dialog.querySelector<HTMLButtonElement>('[data-back]')!);
    await waitFor(async () => expect(dialog.querySelector('[data-style=ripple]')).toHaveFocus());
  },
};
export const ReorderedPhone: Story = { ...Reordered, globals: phone };

const lotus = { id: 8, name: 'Lotus folio', key: 'lotus', style: 'lotus', artwork_version: 2 };
const groupedOptions = options.map((option) => (option.key === 'lotus' ? lotus : option));
export const LotusOnTeaWheel: Story = {
  args: { choices: groupedOptions, active: lotus, granted: true },
  play: open,
};
export const LockedLotusOnTeaWheel: Story = {
  args: { choices: groupedOptions },
  play: async (context) => {
    await open(context);
    const tile = document.querySelector<HTMLButtonElement>('[data-style=lotus]');

    if (!tile) throw Error('Missing Lotus folio');

    await context.userEvent.click(tile);
    await expect(document.querySelector('[data-back]')).toBeVisible();
  },
};
export const HistoricalLotus: Story = { args: { active: options[3] }, play: open };

const current: WheelOption[] = designs.map(
  ({ style, name, stock, premium, key, artwork_version }, index) => ({
    id: index + 100,
    style,
    name,
    key,
    artwork_version,
    composition: stock,
    premium,
  }),
);
const named: WheelOption = {
  id: 115,
  name: 'Evening',
  key: 'evening',
  style: 'brush',
  artwork_version: 1,
  composition: 'TeaWheel',
  premium: true,
};
const namedOptions = [...current, named, { ...named, id: 116, name: 'Dawn', key: 'dawn' }];

export const Published: Story = {
  args: { choices: current, previews: [], granted: true },
  play: open,
};
export const PublishedPhone: Story = { ...Published, globals: phone };
export const LockedPublications: Story = {
  args: { choices: current, previews: [] },
  play: preview,
};
export const LockedPhone: Story = { ...LockedPublications, globals: { ...phone, locale: 'cs' } };
export const Named: Story = {
  args: { choices: namedOptions, previews: [], granted: true, active: named },
  play: async (context) => {
    await open(context);
    const dialog = await within(document.body).findByRole('dialog');
    await expect(within(dialog).getByRole('button', { pressed: true })).toHaveTextContent(
      'Evening',
    );
    await context.userEvent.click(within(dialog).getByRole('button', { name: /Dawn/ }));
    await expect(await context.canvas.findByRole('button', { name: /Wheel: Dawn/ })).toBeVisible();
  },
};

export const LockedProfile: Story = {
  args: { choices: current, previews: [] },
  play: async (context) => {
    await preview(context);
    const dialog = within(await within(document.body).findByRole('dialog'));
    await context.userEvent.click(dialog.getByRole('tab', { name: 'Taste profile' }));
    await waitFor(() => expect(document.querySelector('[data-ready="2d"]')).toBeVisible());
  },
};
export const LockedTower: Story = {
  args: { choices: current, previews: [] },
  play: async (context) => {
    await preview(context);
    const dialog = within(await within(document.body).findByRole('dialog'));
    await context.userEvent.click(dialog.getByRole('tab', { name: 'Taste evolution 3D' }));
    await waitFor(() => expect(document.querySelector('[data-ready="3d"]')).toBeVisible());
  },
};
