import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ActivityCalendar, Button, IconButton, Heading, Panel } from '@/design-system';
import { languageFor } from '@/shared/i18n/format';
import styles from '@stories/YearBrowserPrototype/years.module.css';

const data: Record<number, number[]> = {
  2016: [2, 6],
  2019: [1, 3, 7],
  2021: [6],
  2022: [5, 9, 10],
  2024: [3, 4, 8, 12],
  2025: [1, 2, 4, 6, 7, 10, 12],
  2026: [1, 3, 5, 6, 9, 11, 12],
};
const copy = {
  en: ['Years', 'Months', 'With tastings', 'Previous', 'Next', 'This month', 'Back', 'History'],
  ua: ['Роки', 'Місяці', 'З дегустаціями', 'Назад', 'Далі', 'Цей місяць', 'Повернутися', 'Історія'],
  cs: ['Roky', 'Měsíce', 'S degustacemi', 'Předchozí', 'Další', 'Tento měsíc', 'Zpět', 'Historie'],
};
const months = Array.from({ length: 12 }, (_, i) => i + 1);
const monthKey = (year: number, m: number) => year + '-' + String(m).padStart(2, '0');

function Browser({ variant }: { variant: 'A' | 'B' | 'C' }) {
  const { i18n } = useTranslation();
  const { key, locale } = languageFor(i18n.language);
  const [yearsTitle, monthsTitle, marked, prev, next, reset, back, name] = copy[key];
  const [month, change] = useState('2026-12');
  const [stage, setStage] = useState<'days' | 'years' | 'months'>('days');
  const [year, setYear] = useState(2026);
  const [selected, select] = useState<string>();
  const [y, m] = month.split('-').map(Number);
  const size = variant === 'A' ? 12 : 5;
  const [end, setEnd] = useState(2026);
  const years = Array.from({ length: size }, (_, i) => end - size + 1 + i);
  function go(value: string) {
    change(value);
    select(undefined);
    setStage('days');
  }
  function browse() {
    setYear(y);
    setEnd(Math.min(2026, y + Math.floor(size / 2)));
    setStage('years');
  }
  function choose(value: number) {
    setYear(value);

    if (variant !== 'B') setStage('months');
  }
  function leave() {
    if (stage === 'months') setStage('years');
    else setStage('days');
  }
  const labels = { name, previous: prev, next, reset };
  const days = new Map(
    [
      ['08', 'Spring Mist'],
      ['19', 'Golden Buds'],
    ].map(([d, tea]) => [
      month + '-' + d,
      {
        count: 1,
        label:
          new Date(y, m - 1, Number(d)).toLocaleDateString(locale, { dateStyle: 'long' }) +
          ' · ' +
          tea,
        preview: '17:10 · ' + tea,
      },
    ]),
  );
  const showMonths = stage === 'months';
  const title = showMonths ? String(year) : years[0] + ' – ' + end;
  const move = (step: number) => (showMonths ? setYear(year + step) : setEnd(end + step * size));
  const earlier = () => move(-1);
  const later = () => move(1);
  const items = months.map((n) => {
    const label = new Date(year, n - 1, 1).toLocaleDateString(locale, { month: 'short' });
    const pick = () => go(monthKey(year, n));
    const active = data[year]?.includes(n);
    return (
      <Button
        key={n}
        variant="quiet"
        className={styles.cell}
        onClick={pick}
        data-mark={!!active}
        aria-label={[label, year, active ? marked : ''].join(' ').trim()}
        aria-current={monthKey(year, n) === month ? 'date' : undefined}
      >
        {label}
      </Button>
    );
  });
  const row = years.map((n) => {
    const pick = () => choose(n);
    const monthMark = (k: number) => <i key={k} data-on={!!active?.includes(k)} />;
    const active = data[n];
    return (
      <Button
        key={n}
        className={styles.cell}
        variant="quiet"
        data-mark={!!active}
        onClick={pick}
        aria-pressed={year === n}
        aria-label={n + (active ? ' · ' + marked : '')}
      >
        {n}
        {variant === 'C' && (
          <span className={styles.track} aria-hidden="true">
            {months.map(monthMark)}
          </span>
        )}
        {variant === 'C' && <span aria-hidden="true">›</span>}
      </Button>
    );
  });
  const today = () => go('2026-12');
  const pick = (date: string) => select(selected === date ? undefined : date);
  const open = (
    <Button className={styles.jump} variant="quiet" onClick={browse}>
      {yearsTitle} <span aria-hidden="true">⌄</span>
    </Button>
  );
  return (
    <div className={styles.frame}>
      {stage === 'days' ? (
        <ActivityCalendar
          labels={labels}
          today="2026-12-29"
          locale={locale}
          month={month}
          onMonth={go}
          days={data[y]?.includes(m) ? days : new Map()}
          summary={open}
          selected={selected}
          onPick={pick}
        />
      ) : (
        <Panel className={styles.box}>
          <div className={styles.bar}>
            <Heading size="card">{title}</Heading>
            <IconButton aria-label={prev} onClick={earlier}>
              ‹
            </IconButton>
            <IconButton
              aria-label={next}
              onClick={later}
              disabled={(showMonths ? year : end) >= 2026}
            >
              ›
            </IconButton>
          </div>
          <div className={styles.sub}>
            <span>{marked}</span>
            <Button variant="quiet" onClick={today}>
              {reset}
            </Button>
          </div>
          {!showMonths && (
            <div aria-label={yearsTitle} role="group" className={styles.grid} data-layout={variant}>
              {row}
            </div>
          )}
          {(showMonths || variant === 'B') && (
            <div aria-label={monthsTitle + ' ' + year} role="group" className={styles.grid}>
              {items}
            </div>
          )}
          <Button variant="quiet" onClick={leave}>
            ‹ {back}
          </Button>
        </Panel>
      )}
    </div>
  );
}
const meta = {
  title: 'Pages/Prototypes/History years',
  component: Browser,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Browser>;
export default meta;
type Story = StoryObj<typeof meta>;
export const A: Story = { name: 'A · Year grid', args: { variant: 'A' } };
export const B: Story = { name: 'B · Year strip', args: { variant: 'B' } };
export const C: Story = { name: 'C · Year rows', args: { variant: 'C' } };
