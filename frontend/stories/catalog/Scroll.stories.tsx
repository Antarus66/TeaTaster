import { languageFor } from '@/shared/i18n/format';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Button,
  ChipList,
  FlavorChip,
  FormField,
  InfusionGroup,
  Input,
  Landscape,
  ScrollForm,
  ScrollPanel,
  ScrollSummary,
  ScrollToolbar,
  ScrollTray,
} from '@/design-system';
import { tokens } from '@/design-system/tokens';

import { choices } from '@stories/review/springMist';

import formsStyles from '@/design-system/styles/layout/forms.module.css';
import workspaceStyles from '@/design-system/styles/layout/workspace.module.css';

function Example({ details = false, crowded = false }: { details?: boolean; crowded?: boolean }) {
  const { t, i18n } = useTranslation();
  const [form, showForm] = useState(details);
  const [picks, setPicks] = useState([0, 9, 12]);
  const [value, setValue] = useState('-1');
  const infusion = t('ui.infusion', { number: 2 });
  const locale = languageFor(i18n.language).key;

  const toggleForm = () => showForm(!form);

  const closeForm = () => showForm(false);

  const preventSubmit = (event: React.SubmitEvent<HTMLFormElement>) => event.preventDefault();

  const updateValue = (e: React.ChangeEvent<HTMLInputElement>) => setValue(e.target.value);

  const chips = (crowded ? choices : choices.slice(0, 2)).map((item) => (
    <FlavorChip key={item.id} variant="review" label={item[locale]} color={item.color} />
  ));

  const selections = picks.map((id) => {
    const label = choices[id][locale];

    const removePick = () => setPicks(picks.filter((key) => key !== id));

    return (
      <FlavorChip
        key={id}
        variant="live"
        id={choices[id].id}
        infusion={2}
        label={label}
        color={choices[id].color}
        removeLabel={t('ui.remove', { label }) + ' · ' + infusion}
        onRemove={removePick}
      />
    );
  });

  const resetPicks = () => setPicks([0, 9, 12]);

  return (
    <div style={{ maxWidth: tokens.size.panel, display: 'grid', gap: tokens.space[12] }}>
      <ScrollSummary aria-expanded={form} onClick={toggleForm}>
        <b>{t(form ? 'ui.selections' : 'ui.shortDetails')}</b> · Spring Mist
      </ScrollSummary>
      <div style={{ display: 'grid', height: crowded ? 310 : 440 }}>
        <ScrollPanel
          title={t(form ? 'ui.details' : 'ui.selections')}
          compact={details}
          toolbar={
            <ScrollToolbar>
              <span>{t('ui.tea')} · Spring Mist</span>
            </ScrollToolbar>
          }
        >
          {form ? (
            <ScrollForm
              className={`saveForm ${formsStyles.saveForm}`}
              decoration={!details && <Landscape scene="hills" />}
              footer={
                <footer>
                  <Button variant="primary" disabled={!(Number(value) > 0)} onClick={closeForm}>
                    {t('ui.confirm')}
                  </Button>
                </footer>
              }
              onSubmit={preventSubmit}
            >
              <fieldset>
                <FormField
                  label={t('ui.temperature')}
                  error={Number(value) > 0 ? undefined : t('ui.invalidMeasurement')}
                >
                  <Input type="number" value={value} onChange={updateValue} />
                </FormField>
              </fieldset>
            </ScrollForm>
          ) : (
            <ScrollTray
              className={`tray ${workspaceStyles.tray}`}
              decoration={!details && <Landscape scene="valley" />}
            >
              <InfusionGroup variant="ruled" heading={t('ui.infusion', { number: 1 })}>
                <ChipList>{chips}</ChipList>
              </InfusionGroup>
              <InfusionGroup variant="ruled" heading={`${infusion} · ${t('ui.current')}`} current>
                {picks.length ? (
                  <ChipList>{selections}</ChipList>
                ) : (
                  <Button onClick={resetPicks}>{t('ui.restore')}</Button>
                )}
              </InfusionGroup>
            </ScrollTray>
          )}
        </ScrollPanel>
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
