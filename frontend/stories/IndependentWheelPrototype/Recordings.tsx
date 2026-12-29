import { Button, IconButton } from '@/design-system';
import {
  parent,
  type WheelProps,
  type Label,
  type Family,
} from '@stories/IndependentWheelPrototype/data/edition';
import s from '@stories/IndependentWheelPrototype/Study.module.css';

type Props = {
  chart: WheelProps;
  pigment?: (family: Family) => string;
  infusion: number;
  levels: Record<string, number>;
  set: (label: Label, strength: number) => void;
};

function Entry({ chart, infusion, levels, set, node, pigment }: Props & { node: Label }) {
  const { lang, pick } = chart;
  const name = node[lang];
  const family = parent(node);
  const level = levels[node[0]];
  const clear = () => pick(node);
  const remove =
    ['Remove', 'Видалити', 'Odebrat'][lang] +
    ' ' +
    name +
    ' · ' +
    ['Infusion', 'Пролив', 'Nálev'][lang] +
    ' ' +
    infusion;
  const steps = [1, 2, 3, 4, 5].map((i) => {
    const rate = () => set(node, level === i ? 0 : i);
    const label = name + ' · ' + ['Intensity', 'Інтенсивність', 'Intenzita'][lang] + ' ' + i + '/5';
    return (
      <Button
        variant="icon"
        className={s.strength}
        aria-label={label}
        title={label}
        key={i}
        aria-pressed={i === level}
        onClick={rate}
      >
        <span data-lit={i <= level} />
      </Button>
    );
  });
  return (
    <div className={s.entry}>
      <span className={s.swatch} style={{ background: pigment?.(family) ?? family.color }} />
      <span>{name}</span>
      <div className={s.steps}>{steps}</div>
      <IconButton aria-label={remove} onClick={clear}>
        ×
      </IconButton>
    </div>
  );
}

export function Recordings(props: Props) {
  const { chart } = props;
  const { lang, picks } = chart;
  const entries = picks.map((node) => <Entry {...props} key={node[0]} node={node} />);
  return (
    <section aria-live="polite" className={s.record}>
      <div className={s.legend}>
        <span className={s.label}>
          {['In the cup', 'У чашці', 'V šálku'][lang]} · {picks.length}
        </span>
        <span>{['Intensity', 'Інтенсивність', 'Intenzita'][lang]}</span>
      </div>
      {entries.length ? (
        entries
      ) : (
        <p>
          {
            ['Select an aroma to begin.', 'Оберіть аромат, щоб почати.', 'Začněte výběrem vůně.'][
              lang
            ]
          }
        </p>
      )}
    </section>
  );
}
