import { useState, type ReactNode } from 'react';

import { flowingTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import { Failure } from '@/shared/http';
import { LiveWorkspace } from '@/features/tasting/components/LiveWorkspace/LiveWorkspace';
import {
  FEATURE_FLAGS,
  SessionContext,
  SignInContext,
  SignInDialog,
  SignInOptions,
} from '@/features/account';
import { DraftContext } from '@/features/tasting';
import type { SignInProvider } from '@/design-system';
import { Layout } from '@/features/shell';
import type { Draft } from '@/features/tasting/models/draft';
import type { RawAroma } from '@/shared/types/wheel';
import cs from '@/shared/i18n/locales/cs.json';
import en from '@/shared/i18n/locales/en.json';
import ua from '@/shared/i18n/locales/ua.json';

import schema from '#aroma-schema';
import { wheelCatalog } from '@stories/tasting/wheelCatalog';
import { spring } from '@stories/review/springMist';
import { guestProviders } from '@stories/shell/discovery';

type Node = { name: string; color?: string; ring?: string; children?: Node[] };

function adapt(node: Node, color: string): RawAroma {
  const key = node.name as keyof typeof en.aromas;

  return {
    id: key,
    kind: node.children ? 'category' : 'leaf',
    color: node.color ?? color,
    en: en.aromas[key],
    cs: cs.aromas[key],
    ua: ua.aromas[key],
    ring: node.ring === 'taste' || node.ring === 'character' ? node.ring : undefined,
    children: node.children?.map((child) => adapt(child, node.color ?? color)),
  };
}

const user = {
  id: 'member',
  name: 'Pat',
  membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
  premium_styles: false,
  role: 'member' as const,
  image: null,
};

export const liveDraft: Draft = {
  id: 'local-example',
  owner: user.id,
  revision: 1,
  started: spring.started_at,
  wheel: {
    id: 1,
    revision: 2,
    published: spring.started_at,
    root: {
      color: schema.color,
      children: schema.children.map((node) => adapt(node, schema.color)),
    },
  },
  tracking: true,
  current: 2,
  picks: {
    lemon: [1, 2],
    rose: [1],
    'character-fresh': [1],
    'taste-sweet': [1],
    jasmine: [2],
    'light-honey': [2],
    'taste-velvety': [2],
  },
  tea: spring.tea.id,
  rating: spring.rating,
};

export const flowingDraft: Draft = {
  ...liveDraft,
  wheel: {
    id: 5,
    edition: { key: 'minimal', name: 'Glazed Cup', style: 'minimalist', artwork_version: 2 },
    revision: 3,
    published: spring.started_at,
    root: { color: flowingTree.raw.color, children: flowingTree.raw.children ?? [] },
  },
  picks: { 'sample-2-8': [1, 2], 'sample-3-9': [2], 'light-honey': [2] },
  intensities: {
    1: { 'sample-2-8': 2 },
    2: { 'sample-2-8': 4, 'sample-3-9': 3, 'light-honey': 2 },
  },
};

export const mountainDraft: Draft = {
  ...flowingDraft,
  wheel: {
    ...flowingDraft.wheel,
    id: 7,
    edition: {
      key: 'cloudy-mountains',
      style: 'cloudy-mountains',
      name: 'Cloudy Mountains',
      artwork_version: 1,
    },
    revision: 4,
  },
};

export const citrusDraft: Draft = {
  ...flowingDraft,
  wheel: {
    ...flowingDraft.wheel,
    id: 8,
    edition: { key: 'citrus', name: 'Citrus', style: 'citrus', artwork_version: 1 },
    revision: 5,
  },
  current: 4,
  picks: {
    'sample-3-4': [2, 3, 4],
    bergamot: [1],
    jasmine: [1, 2],
    'light-honey': [1, 2, 3, 4],
    almond: [3, 4],
  },
  intensities: {
    1: { jasmine: 5, bergamot: 4, 'light-honey': 2 },
    2: { 'sample-3-4': 5, jasmine: 4, 'light-honey': 4 },
    3: { 'sample-3-4': 4, 'light-honey': 5, almond: 4 },
    4: { 'sample-3-4': 2, 'light-honey': 3 },
  },
};

export const catalog = wheelCatalog(
  liveDraft,
  flowingDraft.wheel,
  mountainDraft.wheel,
  citrusDraft.wheel,
);

async function request<T>(path: string): Promise<T> {
  if (path === 'teas/') return { results: [spring.tea], next: null } as T;

  if (path === 'tea-types/') return [{ id: spring.tea.type, name: spring.tea.type_name }] as T;

  if (path === 'session/') return { user } as T;

  const wheel = catalog.read(path);

  if (wheel) return wheel as T;

  throw new Error('Offline preview');
}

async function reorderedMenu<T>(path: string): Promise<T> {
  if (path !== 'wheels/current/') return request<T>(path);

  const current = catalog.standard.wheel;
  const { citrus, ripple, shino, lotus, classic, brush, minimalist, folds } = catalog.editions;
  const order = [
    citrus,
    ripple,
    shino,
    lotus,
    classic,
    brush,
    minimalist,
    catalog.editions['cloudy-mountains'],
    folds,
  ];

  return {
    ...current,
    alternatives: order.map(({ id, edition }) => ({ id, ...edition })),
    premium_order: order.filter(({ edition }) => edition.premium).map(({ edition }) => edition.key),
  } as T;
}

async function rejectWrite<T>(path: string): Promise<T> {
  if (path !== 'tastings/') return request<T>(path);

  throw new Failure(400, 'Invalid input', {
    status: 400,
    type: 'urn:tea-taster:problem:invalid-input',
    title: 'Bad Request',
    detail: 'Check the submitted data.',
  });
}

const noop = () => {};

export function LiveFixture({
  draft: initial,
  afterWorkspace,
  expanded = false,
  granted = false,
  premiumEnabled = true,
  stylesEnabled = true,
  sessionFailed = false,
  reordered = false,
  rejectSave = false,
  beforeSave,
  providers = guestProviders,
  emailSignIn = false,
  onProvider = noop,
}: {
  draft: Draft;
  afterWorkspace?: ReactNode;
  expanded?: boolean;
  granted?: boolean;
  premiumEnabled?: boolean;
  stylesEnabled?: boolean | null;
  sessionFailed?: boolean;
  reordered?: boolean;
  rejectSave?: boolean;
  beforeSave?: () => 'proceed' | 'review' | 'waiting';
  providers?: readonly SignInProvider[];
  emailSignIn?: boolean;
  onProvider?: (provider: SignInProvider) => void;
}) {
  const [draft, setDraft] = useState(initial);
  const [open, show] = useState(false);
  const [failed, setFailed] = useState(sessionFailed);
  const refresh = () => setFailed(false);

  const openDialog = () => show(true);

  const clearDraft = async () => {};

  const editDraft = async (change: (d: Draft) => Draft) => {
    setDraft((current) => {
      const next = change(current);
      return current === next ? current : { ...next, revision: current.revision + 1 };
    });
    return true;
  };

  const closeDialog = () => show(false);

  return (
    <SessionContext.Provider
      value={{
        offeredProviders: draft.owner === 'guest' && !failed ? providers : [],
        emailActions: { signIn: emailSignIn && !failed, signUp: false, reset: false },
        featureFlags:
          stylesEnabled === null
            ? undefined
            : {
                [FEATURE_FLAGS.AUTH_GOOGLE]: providers.includes('google'),
                [FEATURE_FLAGS.AUTH_FACEBOOK]: providers.includes('facebook'),
                [FEATURE_FLAGS.AUTH_GITHUB]: providers.includes('github'),
                [FEATURE_FLAGS.TEA_TASTER_PROBE]: false,
                [FEATURE_FLAGS.PREMIUM_WHEELS]: premiumEnabled,
                [FEATURE_FLAGS.TASTING_STYLES]: !failed && stylesEnabled,
              },
        user:
          draft.owner === 'guest'
            ? null
            : {
                ...user,
                membership: granted
                  ? {
                      key: 'lover',
                      name: 'Tea Lover',
                      benefits: ['premium_wheels'],
                      ends_at: null,
                      fallback: null,
                    }
                  : user.membership,
                premium_styles: granted,
              },
        failed,
        login: openDialog,
        logout: noop,
        refresh,
      }}
    >
      <SignInContext.Provider
        value={{
          status: failed ? 'failed' : 'ready',
          start: onProvider,
          retry: refresh,
        }}
      >
        <DraftContext.Provider
          value={{
            draft,
            ready: true,
            resume: noop,
            start: noop,
            acknowledge: clearDraft,
            edit: editDraft,
          }}
        >
          <Layout tasting>
            <LiveWorkspace
              signIn={<SignInOptions />}
              owner={draft.owner === 'guest' ? undefined : user.id}
              refresh={refresh}
              beforeSave={beforeSave}
              request={rejectSave ? rejectWrite : reordered ? reorderedMenu : request}
              initialDetails={expanded ? draft.id : null}
            />
            {afterWorkspace}
          </Layout>
        </DraftContext.Provider>
        <SignInDialog open={open} onClose={closeDialog} />
      </SignInContext.Provider>
    </SessionContext.Provider>
  );
}

export const teaCeremony: Draft = {
  ...liveDraft,
  picks: { 'lime-fruit': [1, 2], lime: [2], 'taste-astringent': [1], 'taste-bitter': [2] },
  intensities: { 1: { 'lime-fruit': 3 }, 2: { 'lime-fruit': 2, lime: 1 } },
  brewing: {
    1: { temperature: 85, volume: 150, weight: 4, seconds: 20 },
    2: { temperature: 90, volume: 150, weight: 4, seconds: 30 },
  },
  notes: 'V prvním nálevu vyniká limetka. Druhý má lehce minerální tón.',
};
