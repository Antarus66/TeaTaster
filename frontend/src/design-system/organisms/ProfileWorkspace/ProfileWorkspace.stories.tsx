import { publicIdentity } from '@/shared/constants';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useEffect, useLayoutEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { LangControls, Layout } from '@/features/shell';
import { SessionContext } from '@/features/account';
import { guestProviders } from '@stories/shell/discovery';
import { phoneWheel } from '@/shared/utils/wheelSize';
import { useSquare } from '@/shared/hooks';
import type { PanelProps, SceneProps } from '@/shared/types/profile';

import ProfileWorkspace, {
  ProfileHeaderScope,
  ProfileHeaderSlot,
} from '@/design-system/organisms/ProfileWorkspace/ProfileWorkspace';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import {
  Heading,
  ProfileNumber,
  ReviewRow,
  ScrollPanel,
  ScrollSummary,
  ScrollTray,
  Surface,
  Textarea,
} from '@/design-system';
import { profileFixtures } from '@stories/profile/profileFixtures';

import phone from '@/design-system/styles/phone.module.css';
import navigationStyles from '@/design-system/styles/layout/navigation.module.css';
import workspaceStyles from '@/design-system/styles/layout/workspace.module.css';

// Controlled slots isolate header and layout behavior from drawing and data adapters.
function Scene({ state, onRest }: SceneProps) {
  const { t } = useTranslation();

  useLayoutEffect(() => onRest?.(state.view), [state.view, onRest]);

  if (state.view === 'wheel') return null;

  return (
    <div style={{ display: 'grid', height: '100%', placeItems: 'center' }}>
      <Heading>{t(state.view === 'profile' ? 'profile.plan' : 'profile.towerTitle')}</Heading>
    </div>
  );
}

function Panel({ data, state, dispatch, title }: PanelProps) {
  const { t } = useTranslation();

  const markers = data.groups.map(({ number }) => {
    if (!number) return null;

    const selectGroup = () => dispatch({ type: 'select', selection: { kind: 'group', number } });

    return (
      <ProfileNumber
        key={number}
        number={number}
        label={t('ui.infusion', { number })}
        active={state.selection.kind === 'group' && state.selection.number === number}
        onClick={selectGroup}
      />
    );
  });

  return <ScrollPanel title={title}>{markers}</ScrollPanel>;
}

const data = profileFixtures.many;
const noop = () => {};

function Example({ access }: { access: 'public' | 'member' | 'guest' }) {
  const { t } = useTranslation();
  const [details, expand] = useState(false);
  const [current, choose] = useState<number | undefined>(1);
  const { ref, size } = useSquare();
  const [dimensions, measure] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const resize = () => measure({ width: window.innerWidth, height: window.innerHeight });
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  const diameter = phoneWheel(dimensions.width, dimensions.height, details);

  const shared = access === 'public';
  const route = shared
    ? { mode: 'review' as const, onFilter: choose }
    : { mode: 'live' as const, onCurrent: choose, pending: false };

  const renderWorkspace = (active: boolean) => {
    const selectedGroups = data.groups.flatMap((group) =>
      current && current !== group.number ? [] : group.picks,
    );

    const toggleDetails = () => expand(!details);

    const rows = data.groups.map(({ number }) => {
      const selectRow = () => choose(number);

      return (
        number && (
          <ReviewRow
            key={number}
            label={t('ui.infusion', { number })}
            active={current === number}
            onSelect={selectRow}
            centered
          />
        )
      );
    });

    return (
      <main
        className={`workspace ${workspaceStyles.workspace} ${phone.workspace}`}
        data-details={details}
        style={diameter ? { gridTemplateRows: `auto ${diameter}px minmax(0, 1fr)` } : undefined}
      >
        <ScrollPanel
          title={t('ui.details')}
          className={`panel details ${workspaceStyles.panel} ${workspaceStyles.details}`}
        >
          <Heading size="card">Spring Mist</Heading>
          {!shared && <Textarea aria-label={t('ui.notes')} />}
        </ScrollPanel>
        <div className={`circle ${workspaceStyles.circle}`} ref={ref}>
          {active && data.tree && size > 0 && (
            <AromaCircle width={size} aromaTree={data.tree} selected={selectedGroups} />
          )}
        </div>
        <ScrollSummary
          className={`switch ${workspaceStyles.switch} ${phone.summary}`}
          aria-expanded={details}
          onClick={toggleDetails}
        >
          {t(details ? 'ui.selections' : 'ui.shortDetails')} · Spring Mist
        </ScrollSummary>
        <ScrollPanel
          title={t('ui.selections')}
          className={`panel picks ${workspaceStyles.panel} ${workspaceStyles.picks}`}
        >
          <ScrollTray
            className={`tray ${workspaceStyles.tray}`}
            role="region"
            aria-label={t('ui.selections')}
          >
            {rows}
          </ScrollTray>
        </ScrollPanel>
      </main>
    );
  };

  const page = (
    <ProfileWorkspace
      {...route}
      data={data}
      identity={access}
      title="Spring Mist"
      current={current}
      Scene={Scene}
      Panel={Panel}
    >
      {renderWorkspace}
    </ProfileWorkspace>
  );

  if (shared) {
    return (
      <ProfileHeaderScope>
        <Surface variant="paper">
          <header className={`bar ${navigationStyles.bar}`}>
            <Heading size="brand" className={`brand ${navigationStyles.brand}`}>
              {publicIdentity.displayName}
            </Heading>
            <ProfileHeaderSlot />
            <LangControls />
          </header>
          {page}
        </Surface>
      </ProfileHeaderScope>
    );
  }

  return (
    <SessionContext.Provider
      value={{
        user:
          access === 'member'
            ? {
                id: 'preview',
                name: 'Pat',
                membership: {
                  key: 'free',
                  name: 'Free',
                  benefits: [],
                  ends_at: null,
                  fallback: null,
                },
                premium_styles: false,
                role: 'member',
                image: null,
              }
            : null,
        offeredProviders: access === 'guest' ? guestProviders : [],
        failed: false,
        login: noop,
        logout: noop,
        refresh: noop,
      }}
    >
      <Layout tasting>{page}</Layout>
    </SessionContext.Provider>
  );
}

const meta = {
  title: 'Templates/Profile workspace',
  component: Example,
  parameters: { layout: 'fullscreen', nextjs: { router: { pathname: '/new-degustation' } } },
  args: { access: 'member' },
} satisfies Meta<typeof Example>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Member: Story = {};
export const Guest: Story = { args: { access: 'guest' }, globals: { locale: 'ua' } };

export const Public: Story = {
  args: { access: 'public' },
  globals: { locale: 'ua', viewport: { value: 'phone' } },
};
