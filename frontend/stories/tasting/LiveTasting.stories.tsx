import { shinoData } from '@stories/profile/shino';
import { glazedCup } from '@stories/profile/glazedCup';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { submission } from '@/features/tasting/models/draft';

import { profileDraft, profileResult, sparseProfile } from '@stories/profile/profileFixtures';
import { verifyWheelPaper } from '@stories/tasting/verifyWheelPaper';
import {
  catalog,
  citrusDraft,
  flowingDraft,
  liveDraft,
  LiveFixture,
  mountainDraft,
  teaCeremony,
} from '@stories/tasting/LiveFixture';

const meta = {
  title: 'Pages/Live tasting',
  component: LiveFixture,
  parameters: {
    layout: 'fullscreen',
    nextjs: { router: { pathname: '/new-degustation' } },
  },
  args: { draft: liveDraft },
} satisfies Meta<typeof LiveFixture>;

export default meta;
type Story = StoryObj<typeof meta>;
const phone = { viewport: { value: 'phone' } };

const measured = {
  ...liveDraft,
  brewing: { 2: { temperature: 85, volume: 150, weight: 4, seconds: 30 } },
};

export const DeepGrain: Story = {
  play: ({ canvasElement }) => verifyWheelPaper(canvasElement, liveDraft.wheel.root),
};

export const HangingScrolls: Story = {
  name: 'Hanging scrolls',
  args: { draft: measured },
  play: async ({ canvasElement }) => {
    await waitFor(async () => {
      const panels = canvasElement.querySelectorAll('[data-appearance="celadon-silk"]');
      await expect(panels).toHaveLength(2);

      for (const panel of panels) {
        const rolls = panel.querySelector(':scope > span[aria-hidden]');
        await expect(rolls).toBeInTheDocument();

        if (window.innerWidth <= 570) await expect(rolls).not.toBeVisible();
      }

      const expected = window.innerWidth > 570 ? ['hills', 'valley'] : [];
      const art = canvasElement.querySelectorAll<HTMLElement>('[data-landscape]');
      await expect(Array.from(art, (el) => el.getAttribute('data-landscape'))).toEqual(expected);

      for (const landscape of art) {
        const bounds = landscape.getBoundingClientRect();

        if (!bounds.height) continue;

        const paper = landscape.closest<HTMLElement>('section[aria-label]')!;
        const left = paper.getBoundingClientRect().left + paper.clientLeft;
        await expect(bounds.left).toBeCloseTo(left, 0);
        await expect(bounds.right).toBeCloseTo(left + paper.clientWidth, 0);
        await expect(
          getComputedStyle(landscape).getPropertyValue('--landscape-fade').trim(),
        ).toMatch(/^linear-gradient\(\s*transparent,[\s\S]*,\s*transparent\s*\)$/);
      }
    });
  },
};

const inkDraft = {
  ...liveDraft,
  id: 'ink-labels',
  wheel: { ...catalog.editions.brush, alternatives: [] },
  current: 1,
  picks: { jasmine: [1], lemon: [1], 'light-honey': [1] },
};

export const FlowingLabels: Story = {
  name: 'Ink currents · Flowing labels',
  args: { draft: inkDraft, granted: true, stylesEnabled: false },
};

export const InkUntracked: Story = {
  args: {
    draft: { ...inkDraft, tracking: false, picks: { jasmine: [] } },
    granted: true,
    stylesEnabled: false,
  },
};

export const AromaIntensity: Story = {
  args: {
    draft: {
      ...liveDraft,
      picks: { lemon: [1, 2], rose: [1], jasmine: [2], 'light-honey': [2] },
      intensities: { 1: { lemon: 4, rose: 3 }, 2: { lemon: 2, jasmine: 5 } },
    },
  },
};

const intensityOnPickDraft = {
  ...liveDraft,
  picks: { jasmine: [2], 'light-honey': [2] },
  intensities: { 2: { jasmine: 3 as const } },
};

async function exerciseIntensity(
  canvasElement: HTMLElement,
  keyboard: {
    keyboard: (keys: string) => Promise<unknown>;
    click: (element: Element) => Promise<unknown>;
  },
) {
  const page = within(canvasElement.ownerDocument.body);
  const lemon = await waitFor(() => {
    const target = canvasElement.querySelector<SVGElement>('[data-ring=outer][data-id=lemon]');
    expect(target).toBeInTheDocument();
    return target!;
  });

  lemon.focus();
  await keyboard.keyboard('{Enter}');
  let slider = await page.findByRole('slider');
  await expect(slider).toHaveValue('4');
  await expect(lemon).toHaveAttribute('aria-pressed', 'true');
  await keyboard.keyboard('{Escape}');
  await expect(page.queryByRole('slider')).not.toBeInTheDocument();
  await expect(lemon).toHaveFocus();
  await expect(canvasElement.querySelector('[data-intensity="4"]')).not.toBeInTheDocument();

  await keyboard.keyboard('{Enter}');
  slider = await page.findByRole('slider');
  await keyboard.keyboard('{Enter}');
  await expect(page.queryByRole('slider')).not.toBeInTheDocument();
  await expect(canvasElement.querySelector('[data-intensity="4"]')).toBeInTheDocument();

  lemon.focus();
  await keyboard.keyboard('{Enter}');
  slider = await page.findByRole('slider');
  await expect(slider).toHaveValue('4');
  await keyboard.keyboard('0');
  await expect(canvasElement.querySelector('[data-intensity="4"]')).not.toBeInTheDocument();
  await expect(lemon).toHaveAttribute('aria-pressed', 'true');
  await keyboard.click(page.getByRole('button', { name: /^(Remove Lemon|Прибрати Лимон)/ }));
  await expect(lemon).toHaveAttribute('aria-pressed', 'false');

  lemon.focus();
  await keyboard.keyboard('{Enter}');
  await expect(await page.findByRole('slider')).toHaveValue('4');
}

export const IntensityOnPick: Story = {
  name: 'Intensity on every pick',
  args: { draft: intensityOnPickDraft },
  globals: { viewport: { value: 'desktop' }, locale: 'en' },
  play: async ({ canvasElement, userEvent: keyboard }) =>
    exerciseIntensity(canvasElement, keyboard),
};

export const TrackStrength: Story = {
  name: 'Track strength',
  args: { draft: intensityOnPickDraft },
  globals: { viewport: { value: 'desktop' }, locale: 'en' },
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement);
    const strength = await canvas.findByRole('checkbox', { name: 'Track strength' });
    const infusions = canvas.getByRole('checkbox', { name: 'Track infusions' });
    await expect(strength).toBeChecked();
    await expect(infusions).toBeChecked();
    const follows = strength.compareDocumentPosition(infusions) & Node.DOCUMENT_POSITION_FOLLOWING;
    await expect(follows).toBeTruthy();
    await userEvent.click(strength);
    await expect(strength).not.toBeChecked();
    await expect(
      canvas.getByText('Hold an aroma on the wheel to set its intensity.'),
    ).toBeVisible();
  },
};

export const TrackStrengthPhone: Story = {
  name: 'Track strength · Ukrainian phone',
  args: { draft: intensityOnPickDraft },
  globals: { ...phone, locale: 'ua' },
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement);
    const strength = await canvas.findByRole('checkbox', { name: 'Відстежувати інтенсивність' });
    await expect(strength).toBeChecked();
    await userEvent.click(strength);
    await expect(
      canvas.getByText('Утримуйте аромат на колі, щоб задати інтенсивність.'),
    ).toBeVisible();
  },
};

export const IntensityOnPickPhone: Story = {
  name: 'Intensity on every pick · Ukrainian phone',
  args: { draft: intensityOnPickDraft },
  globals: { ...phone, locale: 'ua' },
  play: async ({ canvasElement, userEvent: keyboard }) =>
    exerciseIntensity(canvasElement, keyboard),
};

export const English: Story = { globals: { ...phone, locale: 'en' } };
export const Ukrainian: Story = { globals: { ...phone, locale: 'ua' } };
export const Expanded: Story = { globals: phone, args: { draft: measured, expanded: true } };

export const InlineTea: Story = {
  args: {
    draft: {
      ...measured,
      tea: undefined,
      inline: { name: 'Mist', producer: '', type: '', year: '' },
    },
  },
};

export const TrackingOff: Story = {
  args: { draft: { ...liveDraft, tracking: false, picks: { lemon: [], jasmine: [] } } },
};

export const ChangeInfusion: Story = {
  args: { draft: measured },
  globals: { viewport: { value: 'desktop' } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const previous = await canvas.findByRole('button', {
      name: /Previous infusion|Попередній пролив|Předchozí nálev/,
    });
    const temperature = canvasElement.querySelector('input[name=temperature]');
    await expect(temperature).toHaveValue(85);
    previous.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(async () => {
      await expect(canvasElement.querySelector('input[name=temperature]')).toHaveValue(null);
      await expect(canvasElement.querySelector('.tray [aria-current=true]')).toHaveTextContent(
        /(Infusion|Пролив) 1|1\. nálev/,
      );
      await expect(canvasElement.querySelector('.details legend')).toHaveTextContent(
        /(Infusion|Пролив) 1|1\. nálev/,
      );
      await expect(canvasElement.querySelector('[data-id=rose]')).toHaveAttribute(
        'data-selected',
        'true',
      );
    });
  },
};

const guestDraft = {
  ...liveDraft,
  owner: 'guest',
  tea: undefined,
  rating: undefined,
};

export const Guest: Story = {
  globals: phone,
  args: { draft: guestDraft },
};

async function checkGuestActions(
  surface: HTMLElement,
  names = ['Google', 'Facebook', 'GitHub'],
  emailSignIn = false,
) {
  const scope = within(surface);
  const links = scope.getAllByRole('link');
  const providers = scope.getAllByRole('button', {
    name: /^(Sign in with|Увійти через|Přihlásit se přes) /,
  });
  await expect(links).toHaveLength(emailSignIn ? 5 : 4);
  await expect(
    providers.map((button) => button.getAttribute('aria-label')?.split(' ').at(-1)),
  ).toEqual(names);
  await expect(links[3].compareDocumentPosition(providers[0])).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  );

  if (emailSignIn) {
    await expect(links[4]).toHaveAccessibleName(
      /^(Sign in with email|Увійти з поштою|Přihlásit se e-mailem)$/i,
    );
    await expect(links[4]).toHaveAttribute('href', /^\/account\/sign-in/);
    await expect(providers.at(-1)?.compareDocumentPosition(links[4])).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  }
}

export const GuestDetails: Story = {
  args: { draft: guestDraft, expanded: true, onProvider: fn() },
  globals: { viewport: { value: 'desktop' } },
  play: async ({ args, canvas, userEvent }) => {
    const details = canvas.getByRole('region', {
      name: /Tasting details|Деталі дегустації|Podrobnosti degustace/,
    });
    const footer = within(details).getByRole('group', {
      name: /Sign in to keep|Увійдіть|Přihlaste se a ukládejte/,
    });
    const github = await within(footer).findByRole('button', {
      name: /Sign in with GitHub|Увійти через GitHub|Přihlásit se přes GitHub/,
    });
    await checkGuestActions(footer);
    github.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onProvider).toHaveBeenCalledWith('github');
    await expect(canvas.queryByRole('dialog')).not.toBeInTheDocument();
  },
};

export const GuestDetailsCzech: Story = {
  ...GuestDetails,
  globals: { locale: 'cs', viewport: { value: 'desktop' } },
};

export const GuestDetailsUkrainian: Story = {
  ...GuestDetails,
  globals: { ...phone, locale: 'ua' },
  play: async ({ args, canvas, userEvent }) => {
    const toggle = canvas.getByRole('button', {
      expanded: true,
      name: /Вибрані аромати/,
    });
    const google = () => canvas.queryByRole('button', { name: 'Увійти через Google' });
    await expect(google()).toBeVisible();
    await userEvent.click(toggle);
    await expect(google()).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { expanded: false, name: /Деталі/ }));
    await checkGuestActions(canvas.getByRole('group', { name: /Увійдіть/ }));
    await userEvent.click(canvas.getByRole('button', { name: 'Увійти через Google' }));
    await expect(args.onProvider).toHaveBeenCalledWith('google');
  },
};

export const GuestSignIn: Story = {
  args: { draft: guestDraft, expanded: true, emailSignIn: true, onProvider: fn() },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: /^(Sign in|Увійти|Přihlásit se)$/ });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const body = within(canvasElement.ownerDocument.body);
    const dialog = await body.findByRole('dialog', {
      name: /^(Sign in|Увійти|Přihlásit se)$/,
    });
    await expect(
      within(dialog).getByRole('button', { name: /Close|Закрити|Zavřít/ }),
    ).toHaveFocus();
    await checkGuestActions(dialog, undefined, true);
    await userEvent.keyboard('{Escape}');
    await waitFor(async () => await expect(dialog).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
  },
};

export const GuestSignInUkrainian: Story = {
  ...GuestSignIn,
  globals: { ...phone, locale: 'ua' },
};

export const GuestSignInCzech: Story = {
  ...GuestSignIn,
  globals: { ...phone, locale: 'cs' },
};

export const GuestFacebookAndGitHub: Story = {
  args: { draft: guestDraft, expanded: true, providers: ['facebook', 'github'], onProvider: fn() },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const footer = canvas.getByRole('group', {
      name: /Sign in to keep|Увійдіть|Přihlaste se a ukládejte/,
    });
    await checkGuestActions(footer, ['Facebook', 'GitHub']);
    const trigger = canvas.getByRole('button', { name: /^(Sign in|Увійти|Přihlásit se)$/ });
    await userEvent.click(trigger);
    const dialog = await within(canvasElement.ownerDocument.body).findByRole('dialog');
    await checkGuestActions(dialog, ['Facebook', 'GitHub']);
    await userEvent.click(within(dialog).getByRole('button', { name: /Facebook$/ }));
    await expect(args.onProvider).toHaveBeenCalledWith('facebook');
    await userEvent.keyboard('{Escape}');
    await waitFor(async () => await expect(dialog).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
  },
};

export const GuestGitHubOnly: Story = {
  args: { draft: guestDraft, expanded: true, providers: ['github'], onProvider: fn() },
  globals: { ...phone, locale: 'ua' },
  play: async ({ args, canvas, userEvent }) => {
    const footer = canvas.getByRole('group', { name: /Увійдіть/ });
    await checkGuestActions(footer, ['GitHub']);
    await userEvent.click(within(footer).getByRole('button', { name: 'Увійти через GitHub' }));
    await expect(args.onProvider).toHaveBeenCalledWith('github');
  },
};

export const GuestNoProviders: Story = {
  args: { draft: guestDraft, expanded: true, providers: [] },
  play: async ({ canvas }) => {
    const footer = canvas.getByRole('group', {
      name: /Sign in to keep|Увійдіть|Přihlaste se a ukládejte/,
    });
    await expect(within(footer).getAllByRole('link')).toHaveLength(4);
    await expect(within(footer).getByRole('alert')).toBeVisible();
    await expect(within(footer).getByRole('button')).toHaveAccessibleName(
      /Retry session|Повторити вхід|Obnovit relaci/,
    );
    await expect(
      canvas.queryByRole('button', { name: /^(Sign in|Увійти|Přihlásit se)$/ }),
    ).toBeNull();
  },
};

export const GuestSignInSessionFailure: Story = {
  args: { draft: guestDraft, expanded: true, sessionFailed: true },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const footer = canvas.getByRole('group', {
      name: /Sign in to keep|Увійдіть|Přihlaste se a ukládejte/,
    });
    await expect(within(footer).getByRole('alert')).toBeVisible();
    await expect(within(footer).queryByRole('button', { name: /Google/ })).toBeNull();
    await userEvent.click(
      within(footer).getByRole('button', {
        name: /Retry session|Повторити вхід|Obnovit relaci/,
      }),
    );
    await expect(
      within(footer).getByRole('button', {
        name: /Sign in with Google|Увійти через Google|Přihlásit se přes Google/,
      }),
    ).toBeVisible();
    await checkGuestActions(footer);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-id="lemon"]')).toHaveAttribute(
        'aria-pressed',
        'true',
      ),
    );
  },
};

const pendingDraft = { ...liveDraft, pending: submission(liveDraft) };

export const Pending: Story = {
  globals: phone,
  args: { draft: pendingDraft },
};

const retryName = /Retry save|Повторити збереження|Zkusit uložit znovu/;
const saveName = /Save tasting|Зберегти дегустацію|Uložit degustaci/;

export const DeferredTerms: Story = {
  globals: { locale: 'en', viewport: { value: 'desktop' } },
  args: { draft: teaCeremony, expanded: true, beforeSave: fn(() => 'review' as const) },
  play: async ({ canvas, args, userEvent }) => {
    const save = await canvas.findByRole('button', { name: saveName });
    await expect(canvas.queryByText('Review terms')).not.toBeInTheDocument();
    await expect(args.beforeSave).not.toHaveBeenCalled();
    await userEvent.click(save);
    await expect(args.beforeSave).toHaveBeenCalledTimes(1);
    await expect(save).toBeEnabled();
    await expect(canvas.getByRole('textbox', { name: 'Notes' })).toHaveValue(teaCeremony.notes);
  },
};

export const WaitingForReview: Story = {
  globals: { locale: 'en', viewport: { value: 'desktop' } },
  args: { draft: teaCeremony, expanded: true, beforeSave: fn(() => 'waiting' as const) },
  play: async ({ canvas, args, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: saveName }));
    await expect(args.beforeSave).toHaveBeenCalledTimes(1);
    await expect(await canvas.findByText(/Loading/)).toBeVisible();
    await expect(canvas.getByRole('textbox', { name: 'Notes' })).toBeEnabled();
  },
};

export const UnconfirmedRetry: Story = {
  args: { draft: pendingDraft, expanded: true },
  play: async ({ canvas, userEvent }) => {
    const button = await canvas.findByRole('button', { name: retryName });
    await userEvent.click(button);
    await expect(await canvas.findByRole('alert')).toHaveTextContent(
      /Save not confirmed|Збереження не підтверджено|Uložení se nepodařilo potvrdit/,
    );
    await expect(button).toBeEnabled();
    await expect(canvas.getByRole('textbox')).toBeDisabled();
  },
};

export const RejectedSave: Story = {
  args: { draft: pendingDraft, expanded: true, rejectSave: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: retryName }));
    await expect(await canvas.findByRole('alert')).toHaveTextContent(
      /Could not save|Не вдалося зберегти|Uložení se nezdařilo/,
    );
    await expect(canvas.getByRole('button', { name: saveName })).toBeEnabled();
    await expect(canvas.getByRole('textbox')).toBeEnabled();
  },
};

export const DesktopValidation: Story = {
  globals: { locale: 'ua', viewport: { value: 'desktop' } },
  args: { draft: { ...liveDraft, tea: undefined } },
  play: async ({ canvas }) => {
    (await canvas.findByRole('button', { name: /Зберегти дегустацію/ })).click();
    await canvas.findByRole('alert');
  },
};

export const CurvedLabels: Story = {
  globals: { viewport: { value: 'desktop' } },
  play: async ({ canvasElement }) => {
    await waitFor(async () => {
      const captions = (size: number) =>
        canvasElement.querySelectorAll(`[data-category] text[font-size="${size}"] textPath`);
      await expect(captions(28)).toHaveLength(14);
      await expect(captions(18)).toHaveLength(12);
      await expect(
        canvasElement.querySelectorAll('[data-category] text[font-weight="400"] textPath'),
      ).toHaveLength(26);
      await expect(canvasElement.querySelectorAll('[data-ring="taste"] textPath')).toHaveLength(10);
      await expect(
        canvasElement.querySelectorAll('[data-ring="outer"] text, [data-ring="character"] text'),
      ).toHaveLength(132);
      await expect(
        canvasElement.querySelectorAll(
          '[data-ring="outer"] textPath, [data-ring="character"] textPath',
        ),
      ).toHaveLength(0);
    });
  },
};

export const WheelTypography: Story = {
  globals: { viewport: { value: 'desktop' } },
  args: { draft: liveDraft },
  play: async ({ canvasElement }) => {
    await waitFor(async () => {
      const lemon = canvasElement.querySelector('[data-id="lemon"] text');
      await expect(lemon).toHaveAttribute('textLength', String(5 * 22 * 0.68));
      await expect(lemon).toHaveStyle({ fontWeight: '700', stroke: 'none' });
      await expect(canvasElement.querySelectorAll('[data-ring]')).toHaveLength(142);
    });
  },
};

export const AdjacentSelections: Story = {
  args: { draft: { ...liveDraft, tracking: false, picks: { lemon: [] } } },
  play: async ({ canvasElement, userEvent }) => {
    await waitFor(() => expect(canvasElement.querySelector('[data-id="lime-fruit"]')).toBeTruthy());
    const neighbor = canvasElement.querySelector<SVGGElement>('[data-id="lime-fruit"]')!;
    const path = neighbor.querySelector('path');
    await expect(canvasElement.querySelector('[data-id="lemon"] path')?.getAttribute('d')).toMatch(
      /A995,995/,
    );
    await userEvent.hover(neighbor);
    neighbor.focus();
    await expect(path?.getAttribute('d')).toMatch(/A980,980/);
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(path?.getAttribute('d')).toMatch(/A995,995/));
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(path?.getAttribute('d')).toMatch(/A980,980/));
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(path?.getAttribute('d')).toMatch(/A995,995/));
  },
};

// The same pinned six infusions are used by the owner and shared review stories.
const springProfile = profileDraft();

function openProfile(tower = false, all = false): NonNullable<Story['play']> {
  return async ({ canvas, canvasElement, userEvent }) => {
    await canvas.findByRole('tab', { name: /Full wheel|Повне коло|Celé kolo vůní/ });
    await waitFor(() => expect(canvasElement.querySelector('[data-aroma-wheel]')).toBeVisible());
    await userEvent.click(
      canvas.getByRole('tab', {
        name: tower
          ? /^(Taste evolution 3D|Розвиток смаку 3D|Vývoj chuti ve 3D)$/
          : /Taste profile|Профіль смаку|Chuťový profil/,
      }),
    );

    const projectionPanel = canvasElement.querySelector(
      '[data-appearance="celadon-silk"]:has([role="tabpanel"])',
    );
    await expect(projectionPanel).toBeInTheDocument();
    const rollers = projectionPanel?.querySelector(':scope > span[aria-hidden]');
    await expect(rollers).toBeInTheDocument();

    if (projectionPanel?.getAttribute('data-compact') !== 'true' && rollers && projectionPanel) {
      await expect(getComputedStyle(rollers).backgroundImage).toContain('celadon-head');
      await expect(getComputedStyle(rollers).backgroundImage).toContain('celadon-foot');
      await expect(rollers.getBoundingClientRect().width).toBeGreaterThan(
        projectionPanel.getBoundingClientRect().width,
      );
    }

    if (all) await userEvent.click(await canvas.findByRole('button', { name: /^(All|Усі|Vše)$/ }));

    await waitFor(
      () =>
        expect(
          canvasElement.querySelector(tower ? '[data-ready="3d"]' : '[data-ready="2d"]'),
        ).toBeVisible(),
      { timeout: 6000 },
    );
  };
}

export const SpringWheel: Story = { args: { draft: springProfile } };
export const SpringProfile: Story = { args: { draft: springProfile }, play: openProfile() };

export const SpringTower: Story = {
  args: { draft: springProfile },
  play: openProfile(true, true),
};

function openStartingTower(caption: RegExp): NonNullable<Story['play']> {
  return async (context) => {
    await openProfile(true)(context);
    const status = context.canvasElement.querySelector('[data-ready="3d"] [role="status"]');
    await expect(status).toHaveTextContent(caption);
  };
}

export const SessionTower: Story = {
  args: {
    draft: {
      ...liveDraft,
      current: 1,
      tracking: false,
      picks: { lemon: [], rose: [], jasmine: [] },
    },
  },
  play: openStartingTower(/Track infusions to|Відстежуйте проливи|Sledujte nálevy/),
};

export const FirstInfusionTower: Story = {
  args: {
    draft: {
      ...liveDraft,
      current: 1,
      tracking: true,
      picks: { lemon: [1], rose: [1], jasmine: [1] },
    },
  },
  play: openStartingTower(/Add a second infusion|Додайте другий|Přidejte druhý/),
};

export const EmptyProfile: Story = {
  args: { draft: { ...springProfile, picks: {}, brewing: {}, current: 1, tea: undefined } },
  play: openProfile(),
};

export const SparseProfile: Story = {
  args: { draft: profileDraft(sparseProfile) },
  play: openProfile(),
};

export const PhoneTower: Story = {
  args: { draft: springProfile },
  globals: { ...phone, locale: 'ua' },
  play: openProfile(true, true),
};

export const GuestProfile: Story = {
  args: { draft: { ...springProfile, owner: 'guest', tea: undefined } },
  play: openProfile(),
};

export const PendingProfile: Story = {
  args: { draft: { ...springProfile, pending: submission(springProfile) } },
  play: openProfile(true),
};

export const CzechCeremony: Story = { globals: { locale: 'cs' }, args: { draft: teaCeremony } };
export const CzechOffline: Story = {
  globals: { locale: 'cs' },
  args: {
    draft: JSON.parse(
      JSON.stringify(teaCeremony, (key, value) => (key === 'cs' ? undefined : value)),
    ),
  },
};
export const CzechAssignment: Story = {
  globals: { locale: 'cs' },
  args: {
    draft: {
      ...teaCeremony,
      tracking: false,
      picks: { lime: [], 'lime-fruit': [], 'taste-astringent': [], 'taste-bitter': [] },
      intensities: undefined,
    },
  },
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByText('Sledovat nálevy'));
  },
};

export const Shino: Story = {
  args: { draft: catalog.shino, stylesEnabled: false },
};
export const ShinoPhone: Story = {
  ...Shino,
  globals: { ...phone, locale: 'ua' },
};
export const ShinoPending: Story = {
  args: { draft: { ...catalog.shino, pending: submission(catalog.shino) }, stylesEnabled: false },
};

export const Citrus: Story = {
  globals: { viewport: { value: 'desktop' } },
  args: { draft: citrusDraft, stylesEnabled: false },
};
export const CitrusPhone: Story = {
  globals: { ...phone, locale: 'ua' },
  args: { draft: citrusDraft, stylesEnabled: false },
};
export const CitrusPending: Story = {
  globals: { locale: 'cs' },
  args: { draft: { ...citrusDraft, pending: submission(citrusDraft) }, stylesEnabled: false },
};

const glazed = { draft: flowingDraft, stylesEnabled: false };
const waiting = { ...flowingDraft, pending: submission(flowingDraft) };

export const FlowingHues: Story = {
  globals: { viewport: { value: 'desktop' } },
  args: glazed,
};

export const FlowingEmpty: Story = {
  args: {
    ...glazed,
    draft: {
      ...flowingDraft,
      current: 1,
      picks: {},
      intensities: undefined,
      tea: undefined,
      rating: undefined,
    },
  },
};

export const FlowingPhone: Story = {
  globals: { ...phone, locale: 'ua' },
  args: glazed,
  play: async ({ canvasElement, userEvent }) => {
    const group = await waitFor(() => {
      const item = canvasElement.querySelector<SVGGElement>('[data-id="group-2-2"]');

      if (!item) throw Error('Waiting for Sweet blossoms');

      return item;
    });
    await userEvent.click(group);
    await expect(
      canvasElement.querySelector('[data-tier=note]')
        ? canvasElement.querySelector('[data-tier=detail]')
        : canvasElement.querySelector('[data-family-browser] [aria-current=true]'),
    ).toBeVisible();
  },
};

export const FlowingPending: Story = {
  globals: { locale: 'cs' },
  args: { ...glazed, draft: waiting },
};

export const FlowingRecovery: Story = {
  ...RejectedSave,
  args: { ...RejectedSave.args, ...glazed, draft: waiting },
};

export const CloudyMountains: Story = {
  globals: { viewport: { value: 'desktop' } },
  args: { draft: mountainDraft },
  play: async ({ canvas, canvasElement }) => {
    const label = /^(Wheel: Cloudy Mountains|Коло: Хмарні гори|Kolo: Hory v oblacích)$/;
    const picker = await canvas.findByRole('button', { name: label });
    await expect(picker).toBeVisible();
    await expect(picker).toHaveAccessibleName(within(picker).getByText(label).innerText);
    await waitFor(() =>
      expect(
        canvasElement.querySelector('svg[data-artwork=cloudy-mountains] image'),
      ).toBeInTheDocument(),
    );
  },
};

export const CloudyGuest: Story = {
  ...CloudyMountains,
  args: { draft: { ...mountainDraft, owner: 'guest', tea: undefined } },
};

export const CloudyPhone: Story = {
  ...FlowingPhone,
  args: { draft: mountainDraft },
};

export const CloudyStylesOff: Story = {
  args: { draft: mountainDraft, stylesEnabled: false },
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelector('svg[data-artwork=cloudy-mountains]')).toBeVisible(),
    );
    await expect(canvasElement.querySelector('[data-trigger=gallery]')).toBeNull();
  },
};

export const CloudyMissingDecision: Story = {
  ...CloudyStylesOff,
  args: { draft: mountainDraft, stylesEnabled: null },
};

const pendingMountains = { ...mountainDraft, pending: submission(mountainDraft) };

export const CloudyPending: Story = {
  ...UnconfirmedRetry,
  globals: { locale: 'cs' },
  args: { ...UnconfirmedRetry.args, draft: pendingMountains },
};

export const CloudyRecovery: Story = {
  ...RejectedSave,
  args: { ...RejectedSave.args, draft: pendingMountains },
};

const glazedDraft = {
  ...profileDraft({ ...profileResult, groups: glazedCup.groups }),
  wheel: flowingDraft.wheel,
};

export const PearlTrails: Story = {
  args: { draft: glazedDraft, stylesEnabled: true },
  play: openProfile(false, true),
};

export const GlazeRibbons: Story = {
  args: { draft: { ...glazedDraft, owner: 'guest', tea: undefined }, stylesEnabled: false },
  play: openProfile(true, true),
};

export const IronSeam: Story = {
  args: {
    draft: {
      ...profileDraft({ ...profileResult, groups: shinoData.groups }),
      wheel: catalog.shino.wheel,
    },
  },
  play: async (context) => {
    await openProfile(true)(context);
    await context.userEvent.selectOptions(await context.canvas.findByRole('combobox'), 'almond');
    await waitFor(
      () =>
        expect(
          context.canvasElement.querySelector('[data-surface="kiln-freckles"]'),
        ).toHaveAttribute('data-links', '3'),
      { timeout: 15000 },
    );
  },
};
