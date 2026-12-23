import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useEffect, useLayoutEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Layout from '../components/Layout';
import { SessionContext } from '../components/session';
import LangControls from '../components/header/LangControls';
import ProfileWorkspace, {
  ProfileHeaderScope,
  ProfileHeaderSlot,
} from '../components/profile/workspace';
import AromaCircle from '../components/degustation/aroma-circle/AromaCircle';
import { useSquare } from '../components/useSquare';
import phone from '../components/Phone.module.css';
import { phoneWheel } from '../models/phone';
import {
  Heading,
  ProfileNumber,
  ReviewRow,
  ScrollPanel,
  ScrollSummary,
  ScrollTray,
  Surface,
  Textarea,
} from '../design-system';
import type { PanelProps, SceneProps } from '../models/profile/contracts';
import { profileFixtures } from './profileFixtures';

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
  return (
    <ScrollPanel title={title}>
      {data.groups.map(
        ({ number }) =>
          number && (
            <ProfileNumber
              key={number}
              number={number}
              label={t('ui.infusion', { number })}
              active={state.selection.kind === 'group' && state.selection.number === number}
              onClick={() => dispatch({ type: 'select', selection: { kind: 'group', number } })}
            />
          ),
      )}
    </ScrollPanel>
  );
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
      {(active) => (
        <main
          className={`workspace ${phone.workspace}`}
          data-details={details}
          style={
            diameter ? { gridTemplateRows: `auto ${diameter}px minmax(0, 1fr)` } : undefined
          }
        >
          <ScrollPanel title={t('ui.details')} className="panel details">
            <Heading size="card">Spring Mist</Heading>
            {!shared && <Textarea aria-label={t('ui.notes')} />}
          </ScrollPanel>
          <div className="circle" ref={ref}>
            {active && data.tree && size > 0 && (
              <AromaCircle
                width={size}
                aromaTree={data.tree}
                selected={data.groups.flatMap((group) =>
                  current && current !== group.number ? [] : group.picks,
                )}
              />
            )}
          </div>
          <ScrollSummary
            className={`switch ${phone.summary}`}
            aria-expanded={details}
            onClick={() => expand(!details)}
          >
            {t(details ? 'ui.selections' : 'ui.shortDetails')} · Spring Mist
          </ScrollSummary>
          <ScrollPanel title={t('ui.selections')} className="panel picks">
            <ScrollTray className="tray" role="region" aria-label={t('ui.selections')}>
              {data.groups.map(
                ({ number }) =>
                  number && (
                    <ReviewRow
                      key={number}
                      label={t('ui.infusion', { number })}
                      active={current === number}
                      onSelect={() => choose(number)}
                      centered
                    />
                  ),
              )}
            </ScrollTray>
          </ScrollPanel>
        </main>
      )}
    </ProfileWorkspace>
  );
  if (shared)
    return (
      <ProfileHeaderScope>
        <Surface variant="paper">
          <header className="bar">
            <Heading size="brand" className="brand">
              Tea Taster
            </Heading>
            <ProfileHeaderSlot />
            <LangControls />
          </header>
          {page}
        </Surface>
      </ProfileHeaderScope>
    );
  return (
    <SessionContext.Provider
      value={{
        user:
          access === 'member'
            ? { id: 'preview', name: 'Pat', role: 'member', image: null }
            : null,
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
