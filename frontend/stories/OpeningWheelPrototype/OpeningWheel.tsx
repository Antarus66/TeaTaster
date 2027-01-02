import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Button, Heading, IconButton } from '@/design-system';
import { AromaTree, type Aroma } from '@/shared/models/wheel';
import { Clay } from '@/design-system/wheels/designs/Shino/wheel/Shino/Clay';
import { Rim } from '@/design-system/wheels/designs/Shino/wheel/Shino/marks/Rim';
import { useLabels, families, groups, citrus } from '@stories/MobileWheelPrototype/sample';
import type { Actions } from '@stories/MobileWheelPrototype/MobileWheel';
import { useTurn } from '@stories/MobileWheelPrototype/useTurn';
import { Petal } from '@stories/OpeningWheelPrototype/Petal';
import layout from '@stories/MobileWheelPrototype/mobile.module.css';
import styles from '@stories/OpeningWheelPrototype/opening.module.css';

const labels = {
  en: { root: 'Aroma families', back: 'Back', group: 'Choose a group.', aroma: 'Choose aromas.' },
  ua: {
    root: 'Родини ароматів',
    back: 'Назад',
    group: 'Виберіть групу.',
    aroma: 'Виберіть аромати.',
  },
  cs: { root: 'Rodiny vůní', back: 'Zpět', group: 'Vyberte skupinu.', aroma: 'Vyberte vůně.' },
};

type Branch = { node: AromaTree; bearing: number; sweep: number };
const step = 360 / families.length;
const wrap = (index: number) => ((index % families.length) + families.length) % families.length;
const start = families.findIndex(({ family }) => family === groups[citrus].family);

export function OpeningWheel({ selected, toggle }: Actions) {
  const { lang, text } = useLabels();
  const copy = labels[lang];
  const [center, setCenter] = useState(start);
  const [trail, setTrail] = useState<Branch[]>([]);
  const heading = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(false);
  const branch = trail.at(-1);
  const title = branch ? branch.node.label(lang) : copy.root;
  const nodes = branch?.node.children;
  const hasGroups = nodes?.some((node) => node instanceof AromaTree);
  const move = (count: number) => setCenter((value) => wrap(value + count));
  const spin = (count: number) => move(-count);
  const { offset, handlers } = useTurn(step, spin);

  useLayoutEffect(() => {
    if (restoreFocus.current) {
      heading.current?.focus({ preventScroll: true });
      restoreFocus.current = false;
    }
  }, [trail]);

  function back() {
    restoreFocus.current = document.activeElement?.matches(':focus-visible') ?? false;
    setTrail((previous) => previous.slice(0, -1));
  }

  function navigate(event: KeyboardEvent) {
    if (branch && event.key === 'Escape') {
      event.preventDefault();
      back();
    } else if (!branch && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }

  function petal(node: AromaTree | Aroma, angle: number, width: number, rim = false) {
    function choose(trigger: SVGGElement) {
      if (node instanceof AromaTree) {
        restoreFocus.current = trigger.matches(':focus-visible');
        setTrail((previous) => [...previous, { node, bearing: angle, sweep: width }]);
      } else {
        toggle(node.id);
      }
    }

    return (
      <Petal
        key={node.id}
        node={node}
        angle={angle}
        width={width}
        selected={selected}
        onChoose={choose}
        rim={rim}
        highlighted={rim && node === families[center].family}
        opening={branch}
      />
    );
  }

  const petals = nodes
    ? nodes.map((node, i) => {
        const width = 360 / nodes.length;
        const axis = width * i + (nodes.length % 2 === 0 && nodes.length > 2 ? width / 2 : 0);
        return petal(node, axis, width);
      })
    : families.flatMap(({ family }, i) => {
        const angle = 90 + (((i - center + 24) % 16) - 8) * step + offset;
        return angle >= 16 && angle <= 164 ? [petal(family, angle, step, true)] : [];
      });
  const previous = () => move(-1);
  const next = () => move(1);
  const parent = trail.at(-2)?.node.label(lang) ?? copy.root;
  const hint = branch ? (hasGroups ? copy.group : copy.aroma) : text.drag;

  return (
    <div className={layout.browse} data-mode="side" onKeyDown={navigate}>
      <div className={layout.art}>
        <div className={styles.stage}>
          <div className={styles.heading} ref={heading} tabIndex={-1} aria-live="polite">
            {branch && <span>{parent}</span>}
            <Heading level={2} size="card">
              {title}
            </Heading>
            <p>{hint}</p>
          </div>
          <div className={styles.board} data-root={!branch}>
            <svg
              className={styles.wheel}
              viewBox={branch ? '-490 -490 980 980' : '0 -354 490 708'}
              preserveAspectRatio={branch ? 'xMidYMid meet' : 'xMinYMid slice'}
              role="group"
              aria-label={title}
              {...(!branch ? handlers : {})}
            >
              <Clay radius={branch ? 136 : 112} />
              <g
                key={branch?.node.id ?? 'families'}
                className={trail.length === 1 ? styles.fromEdge : undefined}
              >
                {petals}
              </g>
              <Rim />
            </svg>
            {branch && (
              <Button
                className={styles.back}
                onClick={back}
                aria-label={copy.back + ' · ' + parent}
              >
                <span aria-hidden>←</span> {copy.back}
              </Button>
            )}
          </div>
        </div>
      </div>
      <div className={styles.controls}>
        {branch ? (
          !hasGroups && <p>{text.hold}</p>
        ) : (
          <>
            <IconButton aria-label={text.back} onClick={previous}>
              ←
            </IconButton>
            <span aria-live={offset ? 'off' : 'polite'}>{families[center].family.label(lang)}</span>
            <IconButton aria-label={text.forward} onClick={next}>
              →
            </IconButton>
          </>
        )}
      </div>
    </div>
  );
}
