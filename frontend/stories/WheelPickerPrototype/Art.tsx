import { arc } from 'd3';
import type { KeyboardEvent } from 'react';
import { ArcLabel } from '@/design-system';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { useSquare } from '@/shared/hooks';
import { layout, type Aroma } from '@/shared/models/wheel';
import {
  useLabels,
  wheels,
  type Choice,
  type SavedArtwork,
} from '@stories/WheelPickerPrototype/catalog';
import s from '@stories/WheelPickerPrototype/Study.module.css';

const { spans, step, outer } = layout(wheels.minimal.tree);

function band(from: number, to: number, width: number) {
  const half = (width * Math.PI) / 360;
  return (
    arc().cornerRadius(2)({
      innerRadius: from,
      outerRadius: to,
      startAngle: -half,
      endAngle: half,
    }) ?? ''
  );
}

function Sprig() {
  return (
    <g fill="none" stroke="var(--tt-color-green)" strokeWidth="3" strokeLinecap="round">
      <circle r="126" strokeWidth="1" opacity="0.5" />
      <path d="M-39 64 Q-10 34 15 -31 M-8 20 Q-67 7 -59 -56 Q-10 -41 -8 20 M-8 20 Q-32 -19 -44 -32" />
      <path d="M3 0 Q1 -64 65 -81 Q64 -21 3 0 M3 0 Q23 -41 47 -61 M-18 37 Q19 -7 78 15 Q41 59 -18 37 M-18 37 Q13 22 55 21" />
    </g>
  );
}

type ArtProps = {
  choice: Choice;
  selected?: string[];
  pick?: (item: Aroma) => void;
  small?: boolean;
  pinned?: SavedArtwork;
};

function Sample({ selected = [], pick, small }: Omit<ArtProps, 'choice'>) {
  const { language, t } = useLabels();

  const rings = spans.map(({ node, start, end }) => {
    const angle = (start + end) / 2;
    const label = node.label(language);
    const span = end - start;
    return (
      <g key={node.id} transform={'rotate(' + angle + ')'}>
        <path d={band(381, 475, span - 0.6)} fill={node.getColor()} opacity=".48" />
        <path d={band(482, 490, span - 0.65)} fill={node.getColor()} />
        {!small && (
          <ArcLabel
            radius={430}
            reverse={angle > 90 && angle < 270}
            label={label}
            size={22}
            length={Math.min(label.length * 11.6, span * 6.4)}
            weight={525}
          />
        )}
      </g>
    );
  });

  const aromas = outer.map((note, index) => {
    const active = selected.includes(note.id);
    const angle = (index + 0.5) * step;
    const name = note.label(language);
    const choose = () => pick?.(note);
    function press(event: KeyboardEvent) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        choose();
      }
    }
    return (
      <g
        key={note.id}
        transform={'rotate(' + angle + ')'}
        role={pick ? 'button' : undefined}
        aria-label={pick ? name : undefined}
        aria-pressed={pick ? active : undefined}
        onClick={pick ? choose : undefined}
        onKeyDown={pick ? press : undefined}
        tabIndex={pick ? 0 : undefined}
        data-sample={note.id}
      >
        <path
          d={band(139, 375, step - 0.19)}
          fill={active ? 'var(--tt-color-green)' : note.getColor()}
          opacity={active ? 1 : 0.22}
        />
        {!small && (
          <text
            transform={'translate(0 -291) rotate(' + (angle > 180 ? 90 : -90) + ')'}
            dominantBaseline="central"
            textAnchor="middle"
            fontSize="11"
            textLength={name.length > 23 ? 150 : undefined}
            lengthAdjust="spacingAndGlyphs"
            fill={active ? 'var(--tt-color-on-green)' : 'var(--tt-color-ink)'}
            fontWeight={active ? 700 : 450}
            pointerEvents="none"
          >
            {name}
          </text>
        )}
      </g>
    );
  });
  return (
    <svg
      viewBox="-510 -510 1020 1020"
      className={s.sample}
      role={pick ? 'group' : 'img'}
      aria-label={t('ui.wheel')}
    >
      {rings}
      {aromas}
      <Sprig />
    </svg>
  );
}

export function Art({ choice, selected, pick, small, pinned }: ArtProps) {
  const { ref, size } = useSquare();
  return (
    <div ref={ref} className={s.art} data-edition={pinned?.version ?? wheels[choice].version}>
      {choice === 'minimal' ? (
        <Sample selected={selected} pick={pick} small={small} />
      ) : (
        size > 0 && (
          <AppearanceContext.Provider value={pinned ?? wheels[choice]}>
            <AromaCircle
              width={size}
              aromaTree={wheels[choice].tree}
              onPick={pick}
              selected={selected}
            />
          </AppearanceContext.Provider>
        )
      )}
    </div>
  );
}
