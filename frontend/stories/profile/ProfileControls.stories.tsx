import { languageFor } from '@/shared/i18n/format';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { expect, userEvent } from 'storybook/test';

import {
  AllControl,
  CameraControls,
  ProfileAroma,
  ProfileNumber,
  TabPanel,
  Tabs,
  Text,
  TraceSelect,
} from '@/design-system';
import { cameraLabels, occurrenceLabel } from '@/design-system/labels/profile';

import { choices } from '@stories/review/springMist';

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

// Start on Full wheel so pointer hover can be compared with the panel tabs below.
export const HeaderHover: Story = { render: () => <TabGroups /> };
export const PhoneTabs: Story = { globals: phone, render: () => <TabGroups /> };

type Demo = { long?: boolean; empty?: boolean };

function Inspector({ long, empty }: Demo) {
  const { t, i18n } = useTranslation();
  const locale = languageFor(i18n.language).key;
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
  const [number, select] = useState<number | undefined>();

  function show(id = '', n?: number) {
    setTrace(id);
    select(n);
  }

  const summary = number
    ? t('ui.infusion', { number })
    : trace
      ? numbers.join(' · ')
      : t('ui.allAromas');

  const selectTrace = (id: string) => show(id);

  const showAll = () => show();

  const levelButtons = numbers.map((n) => {
    const toggleNumber = () => show('', n === number ? undefined : n);

    return (
      <ProfileNumber
        key={n}
        number={n}
        variant="level"
        label={t('ui.infusion', { number: n })}
        highlighted={!!trace}
        active={number === n}
        onClick={toggleNumber}
      />
    );
  });

  const headings = [1, 3].map((n) => {
    const selectHeading = () => show('', number === n ? undefined : n);

    return (
      <ProfileNumber
        key={n}
        number={n}
        label={t('ui.infusion', { number: n })}
        active={number === n}
        onClick={selectHeading}
      />
    );
  });

  const rows = options.map((item) => {
    const toggleAroma = () => show(trace === item.id ? '' : item.id);

    const cells = [1, 3].map((n) => {
      const selectCell = () => show(item.id, n);

      return (
        <ProfileAroma
          key={n}
          variant="cell"
          color={item.color}
          label={occurrenceLabel(t, item.label, n, n === 1 ? 4 : undefined)}
          muted={!!trace && trace !== item.id}
          active={number === n && trace === item.id}
          onClick={selectCell}
        />
      );
    });

    return (
      <div key={item.id} style={{ display: 'contents' }}>
        <ProfileAroma
          label={item.label}
          color={item.color}
          active={trace === item.id}
          onClick={toggleAroma}
        />
        {cells}
      </div>
    );
  });

  const selectedAroma =
    number && trace
      ? occurrenceLabel(
          t,
          options.find((item) => item.id === trace)!.label,
          number,
          number === 1 ? 4 : undefined,
        )
      : t('profile.guidance');

  return (
    <form style={{ display: 'grid', gap: 'var(--tt-space-12)', maxWidth: '360px' }}>
      <TraceSelect
        label={t('profile.trace')}
        options={empty ? [] : options}
        value={trace}
        onChange={selectTrace}
        summary={summary}
      />
      <AllControl
        all={!trace && !number}
        label={t('profile.all')}
        disabled={empty}
        onAll={showAll}
      />
      {empty ? (
        <Text>{t('profile.start')}</Text>
      ) : (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap' }}>{levelButtons}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) repeat(2, 44px)' }}>
            <span />
            {headings}
            {rows}
          </div>
          <Text tone="caption" aria-live="polite">
            {selectedAroma}
          </Text>
        </>
      )}
    </form>
  );
}

export const ManualSelection: Story = { render: () => <Inspector /> };
export const LongTrace: Story = { globals: phone, render: () => <Inspector long /> };
export const Empty: Story = { render: () => <Inspector empty /> };

function Camera({
  citrus,
  tower,
  disabled,
  plan,
}: {
  citrus?: boolean;
  tower?: boolean;
  disabled?: boolean;
  plan?: boolean;
}) {
  const { t } = useTranslation();
  const [mesh, setMesh] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [names, setNames] = useState(true);
  const [infusions, setInfusions] = useState(true);

  const zoomIn = () => setZoom(zoom + 25);

  const zoomOut = () => setZoom(zoom - 25);

  const resetZoom = () => setZoom(100);

  return (
    <>
      <CameraControls
        labels={cameraLabels(t)}
        disabled={disabled}
        onZoomIn={zoomIn}
        zoomInDisabled={zoom >= 150}
        onZoomOut={zoomOut}
        zoomOutDisabled={zoom <= 50}
        onReset={resetZoom}
        summary={t('ui.allInfusions')}
        plan={plan}
        mesh={citrus ? { checked: mesh, onChange: setMesh } : undefined}
        names={tower ? { checked: names, onChange: setNames } : undefined}
        infusions={tower || plan ? { checked: infusions, onChange: setInfusions } : undefined}
      />
      <output>{zoom}%</output>
    </>
  );
}

export const PlanCamera: Story = { render: () => <Camera /> };
export const TowerCamera: Story = { render: () => <Camera tower /> };
export const CitrusMesh: Story = {
  render: () => <Camera tower citrus />,
  play: async ({ canvas, userEvent }) => {
    const [, infusions, mesh] = canvas.getAllByRole('checkbox');
    await expect(mesh).not.toBeChecked();
    infusions.focus();
    await userEvent.tab();
    await expect(mesh).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(mesh).toBeChecked();
  },
};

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

export const PlanLabels: Story = { render: () => <Camera plan /> };
export const PhonePlanLabels: Story = {
  globals: { ...phone, locale: 'ua' },
  render: () => <Camera plan />,
};
