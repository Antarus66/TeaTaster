import type { KeyboardEvent, ReactNode } from 'react';
import { Heading, IconButton } from '@/design-system';
import { band } from '@/design-system/organisms/AromaCircle/geometry';
import { Clay } from '@/design-system/wheels/designs/Shino/wheel/Shino/Clay';
import { Rim } from '@/design-system/wheels/designs/Shino/wheel/Shino/marks/Rim';
import { useTurn } from '@stories/MobileWheelPrototype/useTurn';
import { useLabels } from '@stories/MobileWheelPrototype/sample';
import s from '@stories/MobileWheelPrototype/mobile.module.css';
import styles from '@stories/TurningQuarterPrototype/study.module.css';

export const ink = 'var(--tt-color-ink)';
export const green = 'var(--tt-color-green)';
export const paper = 'var(--tt-color-on-green)';
export const sector = (angle: number, inner: number, outer: number) =>
  band(-angle / 2 + 0.18, angle / 2 - 0.18, inner, outer);

const instructions = {
  en: {
    spin: 'Drag to turn the wheel.',
    rim: 'Drag to turn the wheel. Tap an aroma to select it.',
    family: 'Tap a family to open its groups.',
    group: 'Tap a group to open its aromas.',
    aroma: 'Tap an aroma to select it.',
    families: 'Aroma families',
    groups: 'Aroma groups',
    back: 'Back',
  },
  ua: {
    spin: 'Крутіть коло пальцем.',
    rim: 'Крутіть коло. Торкніться аромату, щоб вибрати його.',
    family: 'Торкніться родини, щоб відкрити групи.',
    group: 'Торкніться групи, щоб відкрити аромати.',
    aroma: 'Торкніться аромату, щоб вибрати його.',
    families: 'Родини ароматів',
    groups: 'Групи ароматів',
    back: 'Назад',
  },
  cs: {
    spin: 'Přetažením otočíte kolem.',
    rim: 'Otáčejte kolem. Klepnutím vyberte vůni.',
    family: 'Klepnutím na rodinu otevřete skupiny.',
    group: 'Klepnutím na skupinu otevřete vůně.',
    aroma: 'Klepnutím vyberte vůni.',
    families: 'Rodiny vůní',
    groups: 'Skupiny vůní',
    back: 'Zpět',
  },
};

export function useCopy() {
  const { lang } = useLabels();
  return instructions[lang];
}

type StudyProps = {
  children: ReactNode;
  title: string;
  subtitle: string;
  hint: string;
  move: (count: number) => void;
  byGroup?: boolean;
};

export function Study({ children, title, subtitle, hint, move, byGroup }: StudyProps) {
  const { text } = useLabels();
  const previous = () => move(-1);
  const next = () => move(1);

  function navigate(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;

    e.preventDefault();
    move(e.key === 'ArrowLeft' ? -1 : 1);
  }

  return (
    <div className={s.browse} data-mode="side" onKeyDown={navigate}>
      <div className={s.art}>{children}</div>
      <div className={s.selection}>
        <div className={s.navigator}>
          <IconButton aria-label={byGroup ? text.previous : text.back} onClick={previous}>
            ←
          </IconButton>
          <div aria-live="polite">
            <span>{subtitle}</span>
            <Heading level={2} size="card">
              {title}
            </Heading>
          </div>
          <IconButton aria-label={byGroup ? text.next : text.forward} onClick={next}>
            →
          </IconButton>
        </div>
        <p>{hint}</p>
      </div>
    </div>
  );
}

type FanProps = {
  step: number;
  move: (count: number) => void;
  label: string;
  radius: number;
  draw: (offset: number) => ReactNode;
};

export function Fan({ step, move, label, radius, draw }: FanProps) {
  const rotate = (count: number) => move(-count);
  const { handlers, offset } = useTurn(step, rotate);
  const petals = draw(offset);

  return (
    <svg
      className={styles.fan}
      viewBox="0 -350 490 700"
      aria-label={label}
      role="group"
      {...handlers}
    >
      <Clay radius={radius} />
      {petals}
      <Rim />
    </svg>
  );
}

export function Mark({ radius, angle }: { radius: number; angle: number }) {
  return (
    <g pointerEvents="none" transform={`translate(0 ${-radius}) rotate(${-angle})`}>
      <circle r={14} fill={green} />
      <path d="M-7 0l5 5 9-11" fill="none" stroke={paper} strokeWidth={3} />
    </g>
  );
}
