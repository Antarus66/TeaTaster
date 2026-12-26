import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Button,
  ChipList,
  FlavorChip,
  Heading,
  InfusionGroup,
  Landscape,
  Rating,
  ScrollPanel,
  Surface,
  type LandscapeScene,
} from '@/design-system';

import { choices, spring } from '@stories/review/springMist';

import css from '@stories/foundations/InkLandscapes.module.css';

const scenes = [
  ['hills', 'Morning mist', 'Ранковий туман', 'Ranní mlha'],
  ['valley', 'Birds over the valley', 'Птахи над долиною', 'Ptáci nad údolím'],
  ['sail', 'A single sail', 'Самотнє вітрило', 'Osamělá plachta'],
  ['bridge', 'Moon bridge', 'Місячний міст', 'Měsíční most'],
  ['pagoda', 'Hillside pagoda', 'Пагода на схилі', 'Pagoda na svahu'],
  ['bamboo', 'Bamboo in rain', 'Бамбук під дощем', 'Bambus v dešti'],
  ['terraces', 'Tea terraces', 'Чайні тераси', 'Čajové terasy'],
  ['pine', 'Pine above the clouds', 'Сосна над хмарами', 'Borovice nad mraky'],
  ['village', 'Riverside village', 'Село над річкою', 'Vesnice u řeky'],
  ['plum', 'Winter plum', 'Зимова слива', 'Slivoň v zimě'],
] as const satisfies readonly [LandscapeScene, string, string, string][];

function Gallery() {
  const { t, i18n } = useTranslation();
  const ua = i18n.language === 'ua';
  const cs = i18n.language === 'cs';
  const lang = cs ? 'cs' : ua ? 'ua' : 'en';
  const sample = useRef<HTMLElement>(null);
  const [picked, choose] = useState(2);
  const [busy, fill] = useState(false);
  const [scene, en, uk, czech] = scenes[picked];
  const title = cs ? czech : ua ? uk : en;
  const label = cs ? 'Krajina v dolní části' : ua ? 'Пейзаж унизу' : 'Closing wash';
  const group = (i: number) => {
    const chips = [0, 1, 2].map((j) => {
      const item = choices[[1, 4, 0, 9, 7, 5, 3, 2, 6, 8, 11, 12][(3 * i + j) % 12]];

      return <FlavorChip key={item.id} variant="review" label={item[lang]} color={item.color} />;
    });

    return (
      <InfusionGroup key={i} variant="ruled" heading={t('ui.infusion', { number: i + 1 })}>
        <ChipList>{chips}</ChipList>
      </InfusionGroup>
    );
  };

  const options = scenes.map(([id, name, local, cz], i) => {
    const selectScene = (e: React.MouseEvent<HTMLButtonElement>) => {
      choose(i);

      if (e.detail && window.matchMedia('(max-width:900px)').matches) {
        sample.current?.scrollIntoView({ block: 'start' });
      }
    };

    return (
      <Button key={id} aria-pressed={i === picked} onClick={selectScene} className={css.tile}>
        <span className={css.caption}>
          <span>{String(i + 1).padStart(2, '0')}</span>
          {cs ? cz : ua ? local : name}
        </span>
        <Landscape scene={id} />
      </Button>
    );
  });

  const groups = Array.from({ length: busy ? 6 : 2 }, (_, i) => group(i));

  const previousScene = () => choose((picked + scenes.length - 1) % scenes.length);

  const nextScene = () => choose((picked + 1) % scenes.length);

  const toggleBusy = () => fill(!busy);

  return (
    <Surface variant="paper">
      <main className={css.page}>
        <header className={css.top}>
          <div>
            <Heading level={1} size="page">
              {cs ? 'Krajiny kreslené tuší' : ua ? 'Пейзажі тушшю' : 'Ink landscapes'}
            </Heading>
          </div>
          <span>{cs ? 'Deset výhledů' : ua ? 'Десять краєвидів' : 'Ten views'}</span>
        </header>
        <div className={css.sheet}>
          <div
            className={css.gallery}
            role="group"
            aria-label={cs ? 'Vybrat krajinu' : ua ? 'Вибрати пейзаж' : 'Choose a landscape'}
          >
            {options}
          </div>
          <aside ref={sample} className={css.example} aria-label={label}>
            <ScrollPanel
              title={spring.tea.name}
              className={css.sample}
              decoration={<Landscape scene={scene} />}
              tabIndex={0}
            >
              <div className={css.info}>
                <span>
                  {ua ? 'Улун' : spring.tea.type_name} · {spring.tea.producer} · {spring.tea.year}
                </span>
                <Rating readOnly value={spring.rating ?? null} label={t('ui.rating')} />
              </div>
              <p className={css.note}>
                {cs
                  ? 'Jasmín a růžové lístky. S každým nálevem je medový tón výraznější.'
                  : ua
                    ? 'Жасмин і пелюстки троянди. З кожним проливом виразніше відчувається мед.'
                    : 'Jasmine and rose petals. A little more honey comes through with each infusion.'}
              </p>
              <div className={css.groups}>{groups}</div>
            </ScrollPanel>
            <div className={css.controls}>
              <div className={css.arrows}>
                <Button
                  aria-label={
                    cs ? 'Předchozí krajina' : ua ? 'Попередній пейзаж' : 'Previous landscape'
                  }
                  onClick={previousScene}
                >
                  ‹
                </Button>
                <Button
                  aria-label={cs ? 'Další krajina' : ua ? 'Наступний пейзаж' : 'Next landscape'}
                  onClick={nextScene}
                >
                  ›
                </Button>
              </div>
              <div aria-live="polite">
                <strong>{title}</strong>
                <span>{label}</span>
              </div>
              <Button aria-pressed={busy} onClick={toggleBusy}>
                {busy
                  ? cs
                    ? 'Zobrazit méně'
                    : ua
                      ? 'Менше'
                      : 'Show less'
                  : cs
                    ? 'Zobrazit více'
                    : ua
                      ? 'Більше'
                      : 'Show more'}
              </Button>
            </div>
          </aside>
        </div>
      </main>
    </Surface>
  );
}

const meta = {
  title: 'Organisms/Ink landscapes',
  component: Gallery,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Gallery>;

export default meta;
type Story = StoryObj<typeof meta>;
export const ClosingWash: Story = {};
