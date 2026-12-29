import { DayPicker, type DayButtonProps } from '@daypicker/react';
import { enGB } from '@daypicker/react/locale/en-GB';
import { uk } from '@daypicker/react/locale/uk';
import { cs } from '@daypicker/react/locale/cs';
import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';

import { Button } from '@/design-system/elements/actions/Button';
import { IconButton } from '@/design-system/elements/actions/IconButton';
import { Heading } from '@/design-system/elements/content/Heading';
import { Panel } from '@/design-system/templates/Panel';
import { Tooltip } from '@/design-system/overlays';

import styles from '@/design-system/organisms/ActivityCalendar/ActivityCalendar.module.css';

type Activity = { readonly count: number; readonly label: string; readonly preview: ReactNode };
type Days = ReadonlyMap<string, Activity>;
const Activities = createContext<Days>(new Map());
const locales = { 'en-GB': enGB, 'uk-UA': uk, 'cs-CZ': cs };

type Props = {
  month: string;
  today: string;
  selected?: string;
  locale: keyof typeof locales;
  labels: { name: string; previous: string; next: string; reset: string };
  summary: ReactNode;
  days: Days;
  onMonth: (month: string) => void;
  onPick: (date: string) => void;
};

function key(date: Date) {
  return date.toLocaleDateString('sv-SE');
}

const previewSlots = {
  tooltip: { className: styles.tip },
  popper: {
    popperOptions: { strategy: 'fixed' as const },
    modifiers: [{ name: 'preventOverflow', options: { padding: 8, tether: false, altAxis: true } }],
  },
};

function ActivityDay({ day, modifiers, children, ...props }: DayButtonProps) {
  const entry = useContext(Activities).get(day.isoDate);
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  const dots = entry && Array.from({ length: Math.min(entry.count, 3) }, (_, i) => <i key={i} />);
  const button = (
    <Button
      {...props}
      ref={ref}
      variant="icon"
      className={entry ? styles.day : styles.plain}
      aria-label={entry?.label ?? props['aria-label']}
      aria-disabled={!entry || undefined}
      aria-current={modifiers.today ? 'date' : undefined}
      aria-pressed={entry ? !!modifiers.selected : undefined}
    >
      <span className={styles.number}>
        {children}
        {entry && (
          <span className={styles.dots} aria-hidden="true">
            {dots}
          </span>
        )}
      </span>
    </Button>
  );

  if (!entry) return button;

  return (
    <Tooltip
      describeChild
      disableTouchListener
      enterDelay={160}
      placement="top"
      title={entry.preview}
      slotProps={previewSlots}
    >
      {button}
    </Tooltip>
  );
}

function CalendarHeader({ month, today, locale, labels, summary, onMonth }: Props) {
  const first = new Date(month + '-01T12:00');
  const current = today.slice(0, 7);
  const label = first.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
  const previous = () => move(-1);
  const next = () => move(1);
  const reset = () => onMonth(current);
  function move(offset: number) {
    const target = new Date(first.getFullYear(), first.getMonth() + offset, 1, 12);
    onMonth(key(target).slice(0, 7));
  }

  return (
    <>
      <div className={styles.top}>
        <Heading size="card" className={styles.month} aria-live="polite">
          {label}
        </Heading>
        <div className={styles.turn}>
          <IconButton aria-label={labels.previous} className={styles.arrow} onClick={previous}>
            <span aria-hidden="true" />
          </IconButton>
          <IconButton
            aria-label={labels.next}
            className={styles.arrow}
            disabled={month >= current}
            onClick={next}
          >
            <span aria-hidden="true" />
          </IconButton>
        </div>
      </div>
      <div className={styles.info}>
        <span role="status">{summary}</span>
        {month !== current && (
          <Button variant="quiet" className={styles.reset} onClick={reset}>
            {labels.reset}
          </Button>
        )}
      </div>
    </>
  );
}

export function ActivityCalendar(props: Props) {
  const { month, today, selected, days, locale, onPick, onMonth } = props;
  const formatWeekdayName = (date: Date) => date.toLocaleDateString(locale, { weekday: 'short' });
  const change = (date: Date) => onMonth(key(date).slice(0, 7));
  function pick(date: Date) {
    const value = key(date);

    if (days.has(value)) onPick(value);
  }
  const now = new Date(today + 'T12:00');
  return (
    <Panel className={styles.panel} aria-label={props.labels.name}>
      <div className={styles.calendar}>
        <CalendarHeader {...props} />
        <Activities.Provider value={days}>
          <DayPicker
            month={new Date(month + '-01T12:00')}
            today={now}
            endMonth={now}
            locale={locales[locale]}
            weekStartsOn={1}
            hideNavigation
            components={{ DayButton: ActivityDay }}
            classNames={{ month_grid: styles.grid, month_caption: styles.hidden }}
            modifiers={{ selected: selected ? new Date(selected + 'T12:00') : [] }}
            formatters={{ formatWeekdayName }}
            onMonthChange={change}
            onDayClick={pick}
          />
        </Activities.Provider>
      </div>
    </Panel>
  );
}
