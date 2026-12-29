import { Button, Heading } from '@/design-system';
import type { AromaTree, Aroma } from '@/shared/models/wheel';
import { useIntensity, type Editor } from '@/design-system/wheels/interaction/useIntensity';
import s from '@/design-system/wheels/designs/Shino/wheel/Shino/Shino.module.css';

export type Inspection = { family: AromaTree; group?: AromaTree };
type Props = {
  current: Inspection;
  language: string;
  selected: string[];
  intensity?: Editor;
  onPick?: (node: Aroma) => void;
  back: () => void;
  closeLabel: string;
};

export function List({ current, language, selected, intensity, onPick, back, closeLabel }: Props) {
  const { family, group } = current;
  const editor = useIntensity(family.leaves(), intensity);

  const rows = (group ? [group] : family.children).map((item) => {
    if (!('leaves' in item)) return null;

    const buttons = item.leaves().map((note) => {
      const choose = () => onPick?.(note);
      const label = note.label(language);

      if (!onPick) {
        return (
          <span key={note.id} className={s.pick} data-picked={selected.includes(note.id)}>
            {label}
          </span>
        );
      }

      return (
        <Button
          key={note.id}
          variant="quiet"
          className={s.pick}
          data-id={note.id}
          data-ring="outer"
          data-list-note=""
          aria-pressed={selected.includes(note.id)}
          onClick={choose}
        >
          {label}
        </Button>
      );
    });
    return (
      <div key={item.id} className={s.row}>
        <strong style={{ borderColor: item.getColor() }}>{item.label(language)}</strong>
        {buttons}
      </div>
    );
  });
  return (
    <div className={s.list} {...editor.handlers}>
      <Button variant="quiet" className={s.close} onClick={back}>
        <span aria-hidden="true">←</span> {closeLabel}
      </Button>
      <Heading level={2} size="card">
        {family.label(language)}
      </Heading>
      {rows}
      {editor.overlay}
    </div>
  );
}
