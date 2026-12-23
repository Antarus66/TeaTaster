import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { countLabel } from '../i18n/format';
import { choices } from '../stories/springMist';
import {
  Button,
  ChipList,
  FlavorChip,
  FormField,
  Heading,
  InfusionGroup,
  Input,
  Panel,
} from './index';
import { tokens } from './tokens';
import scroll from './Scroll.module.css';

function Example({ details = false, crowded = false }: { details?: boolean; crowded?: boolean }) {
  const { t, i18n } = useTranslation();
  const [form, showForm] = useState(details);
  const [picks, setPicks] = useState([0, 9, 12]);
  const [value, setValue] = useState('-1');
  const infusion = t('ui.infusion', { number: 2 });
  const locale = i18n.language === 'ua' ? 'ua' : 'en';
  const count = picks.length ? countLabel(picks.length, locale) : t('ui.noPicks');
  return (
    <div style={{ maxWidth: tokens.size.panel, display: 'grid', gap: tokens.space[12] }}>
      <Button className={scroll.summary} aria-expanded={form} onClick={() => showForm(!form)}>
        <b>{t(form ? 'ui.selections' : 'ui.shortDetails')}</b> · Spring Mist
      </Button>
      <div style={{ position: 'relative', display: 'grid', height: crowded ? 310 : 440 }}>
        <Panel variant="scroll">
          <Heading>{t(form ? 'ui.details' : 'ui.infusions')}</Heading>
          {form ? (
            <form
              className={`saveForm ${scroll.form}`}
              onSubmit={(event) => event.preventDefault()}
            >
              <fieldset>
                <FormField
                  label={t('ui.temperature')}
                  error={Number(value) > 0 ? undefined : t('ui.invalidMeasurement')}
                >
                  <Input type="number" value={value} onChange={(e) => setValue(e.target.value)} />
                </FormField>
              </fieldset>
              <footer>
                <Button
                  variant="primary"
                  disabled={!(Number(value) > 0)}
                  onClick={() => showForm(false)}
                >
                  {t('ui.confirm')}
                </Button>
              </footer>
            </form>
          ) : (
            <div className={`tray ${scroll.tray}`}>
              <InfusionGroup variant="ruled" heading={t('ui.infusion', { number: 1 })}>
                <ChipList>
                  {(crowded ? choices : choices.slice(0, 2)).map((item) => (
                    <FlavorChip
                      key={item.id}
                      variant="review"
                      label={item[locale]}
                      color={item.color}
                    />
                  ))}
                </ChipList>
              </InfusionGroup>
              <InfusionGroup
                variant="ruled"
                heading={[infusion, t('ui.current'), count].join(' · ')}
                current
              >
                {picks.length ? (
                  <ChipList>
                    {picks.map((id) => {
                      const label = choices[id][locale];
                      return (
                        <FlavorChip
                          key={id}
                          variant="live"
                          id={choices[id].id}
                          infusion={2}
                          label={label}
                          color={choices[id].color}
                          removeLabel={t('ui.remove', { label }) + ' · ' + infusion}
                          onRemove={() => setPicks(picks.filter((key) => key !== id))}
                        />
                      );
                    })}
                  </ChipList>
                ) : (
                  <Button onClick={() => setPicks([0, 9, 12])}>{t('ui.restore')}</Button>
                )}
              </InfusionGroup>
            </div>
          )}
        </Panel>
        <span className={scroll.rollers} aria-hidden />
      </div>
    </div>
  );
}

const meta = { title: 'Organisms/Scroll', component: Example } satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Mounted: Story = {};
export const Crowded: Story = { args: { crowded: true } };
export const Compact: Story = {
  args: { details: true },
  globals: { viewport: { value: 'phone' } },
};
