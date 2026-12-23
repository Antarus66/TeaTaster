import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { expect, userEvent } from 'storybook/test';
import {
  CameraControls,
  PlaybackControls,
  ProfileAroma,
  ProfileNumber,
  TabPanel,
  Tabs,
  Text,
  TraceSelect,
} from '../design-system';
import { cameraLabels, occurrenceLabel, playbackLabels } from '../i18n/profile';
import { choices } from './springMist';

const meta = { title: 'Molecules/Profile controls' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const phone = { viewport: { value: 'phone' }, locale: 'ua' };

function TabGroups() {
  const { t } = useTranslation();
  const header = useId();
  const panel = useId();
  const [view, setView] = useState('wheel');
  const [tab, setTab] = useState('table');
  return (
    <form style={{ display: 'grid', gap: 'var(--tt-space-12)', justifyItems: 'center' }}>
      <Tabs
        id={header}
        placement="header"
        label={t('profile.view')}
        value={view}
        onChange={setView}
        items={[
          { value: 'wheel', icon: 'wheel', label: t('profile.wheel') },
          { value: 'plan', icon: 'plan', label: t('profile.plan') },
          { value: 'tower', icon: 'tower', label: t('profile.tower') },
        ]}
      />
      <TabPanel id={header} value={view}>
        {t('profile.' + view)}
      </TabPanel>
      <Tabs
        id={panel}
        placement="panel"
        label={t('profile.panel')}
        value={tab}
        onChange={setTab}
        items={[
          { value: 'table', label: t('profile.table') },
          { value: 'infusions', label: t('ui.reviewTitle') },
        ]}
      />
      <TabPanel id={panel} value={tab}>
        {t(tab === 'table' ? 'profile.guidance' : 'ui.allInfusions')}
      </TabPanel>
    </form>
  );
}

export const TabsAndPanels: Story = {
  render: () => <TabGroups />,
  play: async ({ canvas }) => {
    const [wheel, plan, tower, table, infusions] = canvas.getAllByRole('tab');
    wheel.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(tower).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(wheel).toHaveFocus();
    await userEvent.click(infusions);
    await userEvent.keyboard('{Home}');
    await expect(table).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(infusions).toHaveFocus();
    await userEvent.click(plan);
    await expect(canvas.getAllByRole('tab', { selected: true })).toEqual([plan, infusions]);
    const [main, side] = canvas.getAllByRole('tabpanel');
    await expect(main).toHaveAttribute('aria-labelledby', plan.id);
    await expect(side).toHaveAttribute('aria-labelledby', infusions.id);
  },
};
export const PhoneTabs: Story = { globals: phone, render: () => <TabGroups /> };

type Demo = { long?: boolean; empty?: boolean; playing?: boolean };
function Inspector({ long, empty, playing = false }: Demo) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'ua' ? 'ua' : 'en';
  const options = [choices[0], choices[9], choices[12]].map((choice) => ({
    ...choice,
    label:
      long && choice === choices[12]
        ? [choice[locale], choices[9][locale], choices[10][locale]].join(' · ')
        : choice[locale],
  }));
  const aroma = options[0];
  const numbers = long ? Array.from({ length: 20 }, (_, i) => i + 1) : [1, 3];
  const [trace, setTrace] = useState(long ? aroma.id : '');
  const [number, select] = useState<number | undefined>(playing ? 1 : undefined);
  const [running, play] = useState(playing);
  function show(id = '', n?: number, run = false) {
    setTrace(id);
    select(n);
    play(run);
  }
  const summary = number
    ? t('ui.infusion', { number })
    : trace
      ? numbers.join(' · ')
      : t('ui.allAromas');
  return (
    <form style={{ display: 'grid', gap: 'var(--tt-space-12)', maxWidth: '360px' }}>
      <TraceSelect
        label={t('profile.trace')}
        options={empty ? [] : options}
        value={trace}
        onChange={(id) => show(id)}
        summary={summary}
      />
      <PlaybackControls
        all={!trace && !number && !running}
        labels={playbackLabels(t)}
        disabled={empty}
        playing={running}
        onAll={() => show()}
        onToggle={() => show('', number ?? 1, !running)}
      />
      {empty ? (
        <Text>{t('profile.start')}</Text>
      ) : (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap' }}>
            {numbers.map((n) => (
              <ProfileNumber
                key={n}
                number={n}
                variant="level"
                label={t('ui.infusion', { number: n })}
                highlighted={!!trace}
                active={number === n}
                onClick={() => show('', n === number ? undefined : n)}
              />
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) repeat(2, 44px)' }}>
            <span />
            {[1, 3].map((n) => (
              <ProfileNumber
                key={n}
                number={n}
                label={t('ui.infusion', { number: n })}
                active={number === n}
                onClick={() => show('', number === n ? undefined : n)}
              />
            ))}
            {options.map((item) => (
              <div key={item.id} style={{ display: 'contents' }}>
                <ProfileAroma
                  label={item.label}
                  color={item.color}
                  active={trace === item.id}
                  onClick={() => show(trace === item.id ? '' : item.id)}
                />
                {[1, 3].map((n) => (
                  <ProfileAroma
                    key={n}
                    variant="cell"
                    color={item.color}
                    label={occurrenceLabel(t, item.label, n, n === 1 ? 4 : undefined)}
                    muted={!!trace && trace !== item.id}
                    active={number === n && trace === item.id}
                    onClick={() => show(item.id, n)}
                  />
                ))}
              </div>
            ))}
          </div>
          <Text tone="caption" aria-live="polite">
            {number && trace
              ? occurrenceLabel(
                  t,
                  options.find((item) => item.id === trace)!.label,
                  number,
                  number === 1 ? 4 : undefined,
                )
              : t('profile.guidance')}
          </Text>
        </>
      )}
    </form>
  );
}

export const TraceAndPlayback: Story = { render: () => <Inspector /> };
export const Playing: Story = { render: () => <Inspector playing /> };
export const LongTrace: Story = { globals: phone, render: () => <Inspector long /> };
export const Empty: Story = { render: () => <Inspector empty /> };

function Camera({ tower, disabled }: { tower?: boolean; disabled?: boolean }) {
  const { t } = useTranslation();
  const [zoom, setZoom] = useState(100);
  const [names, setNames] = useState(true);
  const [infusions, setInfusions] = useState(true);
  return (
    <>
      <CameraControls
        labels={cameraLabels(t)}
        disabled={disabled}
        onZoomIn={() => setZoom(zoom + 25)}
        zoomInDisabled={zoom >= 150}
        onZoomOut={() => setZoom(zoom - 25)}
        zoomOutDisabled={zoom <= 50}
        onReset={() => setZoom(100)}
        summary={t('ui.allInfusions')}
        names={tower ? { checked: names, onChange: setNames } : undefined}
        infusions={tower ? { checked: infusions, onChange: setInfusions } : undefined}
      />
      <output>{zoom}%</output>
    </>
  );
}
export const PlanCamera: Story = { render: () => <Camera /> };
export const TowerCamera: Story = { render: () => <Camera tower /> };
export const Disabled: Story = { render: () => <Camera disabled tower /> };
export const PhoneCamera: Story = {
  globals: phone,
  render: () => <Camera tower />,
  play: async ({ canvas }) => {
    const [names, infusions] = canvas.getAllByRole('checkbox');
    await userEvent.click(names);
    await expect(names).not.toBeChecked();
    await expect(infusions).toBeChecked();
    await userEvent.tab();
    await expect(infusions).toHaveFocus();
  },
};
