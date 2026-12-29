import { publicIdentity } from '@/shared/constants';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useTranslation } from 'react-i18next';

import { tokens } from '@/design-system/tokens';
import * as D from '@/design-system';

import schema from '#aroma-schema';
import * as A from '@stories/catalog/Atoms.stories';
import * as M from '@stories/catalog/Molecules.stories';
import * as O from '@stories/catalog/Organisms.stories';

const meta = { title: 'Foundations/Tokens' } satisfies Meta;

export default meta;

const wheelColors = {
  ...Object.fromEntries(schema.children.map((f) => [f.name, f.color || tokens.color.field])),
};

function Samples({ values }: { values: Record<string, string> }) {
  const swatches = Object.entries(values).map(([name, value]) => (
    <div key={name}>
      <div
        style={{
          height: tokens.size.target,
          background: value,
          borderRadius: tokens.radius.chip,
          border: '1px solid ' + tokens.color.chipLine,
        }}
      />
      <strong>{name}</strong> {value}
    </div>
  ));

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))',
        gap: tokens.space[12],
      }}
    >
      {swatches}
    </div>
  );
}

export function Palette() {
  const { t } = useTranslation();

  return (
    <section
      style={{
        display: 'grid',
        gap: tokens.space[14],
        fontFamily: tokens.font.body,
        fontSize: tokens.type.caption,
        color: tokens.color.ink,
      }}
    >
      <D.Heading>{t('ui.details')}</D.Heading>
      <Samples values={tokens.color} />
      <D.Heading>{t('ui.wheel')}</D.Heading>
      <Samples values={wheelColors} />
    </section>
  );
}

function WheelLettering() {
  const { t } = useTranslation();

  return (
    <div style={{ fontFamily: tokens.font.wheel, textTransform: 'uppercase' }}>
      <div style={{ fontWeight: tokens.weight.wheelCategory }}>
        Source Sans 3 · {t('aromas.fruits')}
      </div>
      <div
        style={{
          letterSpacing: tokens.tracking.wheelChoice,
          fontWeight: tokens.weight.wheelChoice,
        }}
      >
        {t('aromas.lemon')} ·{' '}
        <span style={{ fontWeight: tokens.weight.wheelHover }}>{t('aromas.rose')}</span> ·{' '}
        <span style={{ fontWeight: tokens.weight.wheelSelected }}>{t('aromas.jasmine')}</span>
      </div>
    </div>
  );
}

export const Typography: StoryObj<typeof meta> = {
  render: function TypographySample() {
    const { t, i18n } = useTranslation();

    return (
      <D.ListingLayout>
        <D.Heading level={1} size="display" wordmark>
          {publicIdentity.displayName}
        </D.Heading>
        <D.Panel>
          <D.Heading size="brand">{publicIdentity.displayName}</D.Heading>
          <D.Heading size="page">
            {i18n.language === 'cs'
              ? 'Jarní mlha'
              : i18n.language === 'ua'
                ? 'Весняний туман'
                : 'Spring Mist'}
          </D.Heading>
          <D.Heading level={3} size="card">
            Ґґ Єє Іі Її · Spring Mist · Čč Ďď Ěě Ňň Řř Šš Ťť Ůů Žž
          </D.Heading>
          <WheelLettering />
          <D.Heading level={3}>{t('ui.notes')}</D.Heading>
          <D.Text>{t('ui.details')} · 85 °C</D.Text>
          <D.ActionRow>
            <D.Button>{t('ui.cancel')}</D.Button>
            <D.Button disabled>{t('ui.save')}</D.Button>
          </D.ActionRow>
        </D.Panel>
      </D.ListingLayout>
    );
  },
};

function Scale({ name, values }: { name: string; values: Record<string, string> }) {
  const samples = Object.entries(values).map(([key, value]) => (
    <D.ActionRow key={key} style={{ flexWrap: 'wrap' }}>
      <div
        style={{
          width: name === 'radius' ? tokens.size.control : value,
          maxWidth: '50%',
          height: tokens.space[18],
          background: tokens.color.green,
          borderRadius: name === 'radius' ? value : undefined,
        }}
      />
      <D.Text>
        {key} · {value}
      </D.Text>
    </D.ActionRow>
  ));

  return (
    <D.Panel aria-label={name} tabIndex={0} style={{ gap: tokens.space[6] }}>
      <D.Heading>{name}</D.Heading>
      {samples}
    </D.Panel>
  );
}

export function Overview() {
  const { t } = useTranslation();
  const grid = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,320px),1fr))',
    gap: tokens.space[12],
  };

  const examples = Object.entries(tokens.type).map(([key, value]) => {
    const header = key === 'headerBrand' || key === 'phoneBrand';
    const sample = header
      ? { fontFamily: tokens.font.wordmark, fontWeight: tokens.weight.strong }
      : { fontFamily: tokens.font.body };
    return (
      <div key={key} style={{ fontSize: value, ...sample }}>
        {key} · {value}
      </div>
    );
  });

  return (
    <main
      style={{
        maxWidth: 1440,
        minHeight: 3200,
        marginInline: 'auto',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: tokens.space[12],
        padding: tokens.size.inset,
      }}
    >
      <D.Heading level={1} size="display">
        <span style={{ fontFamily: tokens.font.wordmark }}>{publicIdentity.displayName}</span> ·{' '}
        {t('ui.overview')}
      </D.Heading>
      <Palette />
      <div style={grid}>
        <D.Panel style={{ gap: tokens.space[6] }}>
          <A.Heading />
          <WheelLettering />
        </D.Panel>
        <D.Panel style={{ gap: tokens.space[6] }}>
          {examples}
          <A.Text />
        </D.Panel>
      </div>
      <div style={grid}>
        <Scale name="space" values={tokens.space} />
        <Scale name="radius" values={tokens.radius} />
        <Scale name="size" values={tokens.size} />
      </div>
      <D.Panel style={{ gap: tokens.space[6] }}>
        <D.Heading size="page">Atoms</D.Heading>
        <A.Button variant="primary" />
        <A.Checkbox />
        <A.CompactFields />
        <A.Chip />
        <D.ActionRow>
          <A.IconButton />
          <A.Link />
          <A.Star />
        </D.ActionRow>
      </D.Panel>
      <D.Heading size="page">Molecules</D.Heading>
      <M.FormField />
      <div style={grid}>
        <D.Panel style={{ gap: tokens.space[6] }}>
          <M.BrewingFields />
          <M.Rating />
        </D.Panel>
        <D.Panel style={{ gap: tokens.space[6] }}>
          <M.NumberStepper />
          <M.InfusionSelector />
          <M.InfusionGroup />
        </D.Panel>
      </div>
      <M.FilterChip />
      <D.Heading size="page">Organisms</D.Heading>
      <O.RecordCard />
      <O.Panel />
      <D.ActionRow>
        <O.Menu />
        <O.Dialog />
      </D.ActionRow>
      <M.EmptyState />
      <M.Alert />
    </main>
  );
}

Overview.parameters = { layout: 'fullscreen' };
