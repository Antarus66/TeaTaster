import { Study } from '@stories/IndependentWheelPrototype/Study';
import { Hairline, Edge, Wash } from '@stories/MinimalistPrototype/layouts/Dense';
import { Index, Fold, Orbit } from '@stories/MinimalistPrototype/layouts/Focus';
import { Dots, Spokes, Ink } from '@stories/MinimalistPrototype/layouts/Sparse';
import s from '@stories/MinimalistPrototype/Minimal.module.css';

const drawings = { Hairline, Edge, Wash, Index, Fold, Orbit, Dots, Spokes, Ink };
export function Minimal({ design }: { design: keyof typeof drawings }) {
  return (
    <div data-design={design} className={s.scope}>
      <Study key={design} edition="silk" drawing={drawings[design]} />
    </div>
  );
}
