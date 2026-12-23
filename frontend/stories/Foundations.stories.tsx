import { useTranslation } from 'react-i18next';
import { tokens } from '../design-system/tokens';
import schema from '../aroma-schema.json';

const meta = { title: 'Foundations/Tokens' };
export default meta;
const wheelColors = {
  ...Object.fromEntries(schema.children.map((f) => [f.name, f.color || tokens.color.field])),
};

function Samples({ values }: { values: Record<string, string> }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))',
        gap: tokens.space[12],
      }}
    >
      {Object.entries(values).map(([name, value]) => (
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
      ))}
    </div>
  );
}
export function Palette() {
  const { t } = useTranslation();
  return (
    <section
      style={{
        fontFamily: tokens.font.body,
        fontSize: tokens.type.caption,
        color: tokens.color.ink,
      }}
    >
      <h2>{t('ui.details')}</h2>
      <Samples values={tokens.color} />
      <h2>{t('ui.wheel')}</h2>
      <Samples values={wheelColors} />
    </section>
  );
}
import * as D from '../design-system';
import * as A from './Atoms.stories';
import * as M from './Molecules.stories';
import * as O from './Organisms.stories';

function Scale({ name, values }: { name: string; values: Record<string, string> }) {
  return (
    <D.Panel aria-label={name} tabIndex={0} style={{ gap: tokens.space[6] }}>
      <D.Heading>{name}</D.Heading>
      {Object.entries(values).map(([key, value]) => (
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
      ))}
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
        background: tokens.color.paper,
      }}
    >
      <D.Heading level={1} size="display">
        Tea Taster · {t('ui.overview')}
      </D.Heading>
      <Palette />
      <div style={grid}>
        <D.Panel style={{ gap: tokens.space[6] }}>
          <A.Heading />
        </D.Panel>
        <D.Panel style={{ gap: tokens.space[6] }}>
          {Object.entries(tokens.type).map(([key, value]) => (
            <div key={key} style={{ fontSize: value, fontFamily: tokens.font.body }}>
              {key} · {value}
            </div>
          ))}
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
