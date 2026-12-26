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
  ['hills', 'Morning mist', 'Ранковий туман'],
  ['valley', 'Birds over the valley', 'Птахи над долиною'],
  ['sail', 'A single sail', 'Самотнє вітрило'],
  ['bridge', 'Moon bridge', 'Місячний міст'],
  ['pagoda', 'Hillside pagoda', 'Пагода на схилі'],
  ['bamboo', 'Bamboo in rain', 'Бамбук під дощем'],
  ['terraces', 'Tea terraces', 'Чайні тераси'],
  ['pine', 'Pine above the clouds', 'Сосна над хмарами'],
  ['village', 'Riverside village', 'Село над річкою'],
  ['plum', 'Winter plum', 'Зимова слива'],
] as const satisfies readonly [LandscapeScene, string, string][];

function Gallery() {
  const { t, i18n } = useTranslation();
  const ua = i18n.language === 'ua';
  const lang = ua ? 'ua' : 'en';
  const sample = useRef<HTMLElement>(null);
  const [picked, choose] = useState(2);
  const [busy, fill] = useState(false);
  const [scene, en, uk] = scenes[picked];
  const title = ua ? uk : en;
  const label = ua ? 'Пейзаж унизу' : 'Closing wash';
  const group = (i: number) => (
    <InfusionGroup key={i} variant="ruled" heading={t('ui.infusion', { number: i + 1 })}>
      <ChipList>
        {[0, 1, 2].map((j) => {
          const item = choices[[1, 4, 0, 9, 7, 5, 3, 2, 6, 8, 11, 12][(3 * i + j) % 12]];

          return (
            <FlavorChip key={item.id} variant="review" label={item[lang]} color={item.color} />
          );
        })}
      </ChipList>
    </InfusionGroup>
  );

  return (
    <Surface variant="paper">
      <main className={css.page}>
        <header className={css.top}>
          <div>
            <Heading level={1} size="page">
              {ua ? 'Пейзажі тушшю' : 'Ink landscapes'}
            </Heading>
          </div>
          <span>{ua ? 'Десять краєвидів' : 'Ten views'}</span>
        </header>
        <div className={css.sheet}>
          <div
            className={css.gallery}
            role="group"
            aria-label={ua ? 'Вибрати пейзаж' : 'Choose a landscape'}
          >
            {scenes.map(([id, name, local], i) => (
              <Button
                key={id}
                aria-pressed={i === picked}
                onClick={(e) => {
                  choose(i);

                  if (e.detail && window.matchMedia('(max-width:900px)').matches) {
                    sample.current?.scrollIntoView({ block: 'start' });
                  }
                }}
                className={css.tile}
              >
                <span className={css.caption}>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {ua ? local : name}
                </span>
                <Landscape scene={id} />
              </Button>
            ))}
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
                {ua
                  ? 'Жасмин і пелюстки троянди. З кожним проливом виразніше відчувається мед.'
                  : 'Jasmine and rose petals. A little more honey comes through with each infusion.'}
              </p>
              <div className={css.groups}>
                {Array.from({ length: busy ? 6 : 2 }, (_, i) => group(i))}
              </div>
            </ScrollPanel>
            <div className={css.controls}>
              <div className={css.arrows}>
                <Button
                  aria-label={ua ? 'Попередній пейзаж' : 'Previous landscape'}
                  onClick={() => choose((picked + scenes.length - 1) % scenes.length)}
                >
                  ‹
                </Button>
                <Button
                  aria-label={ua ? 'Наступний пейзаж' : 'Next landscape'}
                  onClick={() => choose((picked + 1) % scenes.length)}
                >
                  ›
                </Button>
              </div>
              <div aria-live="polite">
                <strong>{title}</strong>
                <span>{label}</span>
              </div>
              <Button aria-pressed={busy} onClick={() => fill(!busy)}>
                {busy ? (ua ? 'Менше' : 'Show less') : ua ? 'Більше' : 'Show more'}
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
