import { publicIdentity } from '@/shared/constants';
import { useState, type ChangeEvent } from 'react';
import { Button, Checkbox, FormField, Heading, Input, Select } from '@/design-system';
import { Artwork } from '@stories/DesignStudyPrototype/Artwork';
import {
  Brewing,
  Flavors,
  Infusions,
  Notes,
  Save,
  Stars,
  type Props,
} from '@stories/DesignStudyPrototype/Controls';
import s from '@stories/DesignStudyPrototype/Study.module.css';
import layout from '@stories/DesignStudyPrototype/workspace.module.css';

function FieldStates({ example }: Props) {
  const { t } = example;
  const [value, setValue] = useState('');
  const change = (e: ChangeEvent<HTMLInputElement>) => setValue(e.target.value);

  return (
    <div className={layout.fieldStates}>
      <FormField label={t('ui.teaType')}>
        <Select className={s.field} defaultValue="oolong">
          <option value="">{t('ui.allTypes')}</option>
          <option value="oolong">{example.words.oolong}</option>
        </Select>
      </FormField>
      <FormField label={t('ui.teaName')} error={!value.trim() ? t('ui.chooseTea') : undefined}>
        <Input
          value={value}
          onChange={change}
          className={s.field}
          placeholder={example.words.tea}
        />
      </FormField>
    </div>
  );
}

export function Specimens({ example, reset }: Props & { reset: () => void }) {
  const { direction, words, t } = example;
  const palette = words.colors.map((color, i) => (
    <div key={color}>
      <div data-swatch={i} />
      {color}
    </div>
  ));

  return (
    <main className={layout.board}>
      <div className={layout.intro}>
        <div>
          <span className={s.kicker}>
            {publicIdentity.displayName} &nbsp; / &nbsp; {direction}
          </span>
          <Heading level={1} size="display" className={s.tea}>
            {words.directions[direction]}
          </Heading>
        </div>
        <div className={s.art}>
          <Artwork direction={direction} />
        </div>
      </div>
      <div className={layout.samples}>
        <section>
          <Heading className={s.kicker}>{words.palette}</Heading>
          <div className={layout.palette}>{palette}</div>
          <Heading className={s.kicker}>{words.type}</Heading>
          <div>
            <Heading size="page">{words.tea}</Heading>
            <Heading size="card" level={3}>
              {words.oolong} · Cloud Ridge
            </Heading>
            <p>{words.note}</p>
          </div>
          <Stars example={example} />
        </section>
        <section>
          <Heading className={s.kicker}>{words.controls}</Heading>
          <FieldStates example={example} />
          <Brewing example={example} />
          <label className={layout.check}>
            <Checkbox defaultChecked />
            {t('ui.track')}
          </label>
        </section>
        <section>
          <Heading className={s.kicker}>{t('ui.reviewTitle')}</Heading>
          <div>
            <Infusions example={example} />
            <Flavors example={example} />
          </div>
          <Notes example={example} />
          <Heading className={s.kicker}>{words.actions}</Heading>
          <div className={layout.buttons}>
            <Save example={example} />
            <Button className={s.secondary} onClick={reset}>
              {words.reset}
            </Button>
            <Button className={s.secondary} disabled>
              {t('ui.confirm')}
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}
