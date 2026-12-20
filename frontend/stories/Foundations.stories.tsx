import { useTranslation } from 'react-i18next';
import { tokens } from '../design-system/tokens';
import schema from '../aroma-schema.json';

const meta = { title: 'Foundations/Tokens' }; export default meta;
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
              height: 44,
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
