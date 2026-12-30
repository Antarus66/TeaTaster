import { useTranslation } from 'react-i18next';
import type { Aroma, AromaTree } from '@/shared/models/wheel';
import type { ProfileGroup } from '@/shared/types/profile';
import { Button } from '@/design-system/elements/actions/Button';
import { PaperDialog } from '@/design-system/molecules/feedback/PaperDialog/PaperDialog';
import { intensityLabel } from '@/design-system/labels/intensity';
import { useIntensity, type Editor } from '@/design-system/wheels/interaction/useIntensity';
import s from '@/design-system/wheels/designs/InkCurrents/wheel/AromaDialog/AromaDialog.module.css';

type Props = {
  group: AromaTree;
  selected: string[];
  onPick?: (note: Aroma) => void;
  intensity?: Editor;
  infusion?: ProfileGroup;
  remember: (id: string) => void;
  close: () => void;
};

export function AromaDialog({
  group,
  selected,
  onPick,
  intensity,
  infusion,
  remember,
  close,
}: Props) {
  const { t, i18n } = useTranslation();
  const notes = group.leaves();
  const editor = useIntensity(notes, intensity, 'dialog');
  const choices = notes.map((note) => {
    const { id } = note;
    const label = note.label(i18n.language);
    const picked = selected.includes(id);

    if (!onPick) {
      const reading = intensityLabel(t, infusion?.intensities?.[id]);
      return (
        <span key={id} className={s.reading} data-aroma={id} data-picked={picked}>
          {picked ? t('ui.selected', { label }) : label}
          {picked && infusion && <small>{reading?.label ?? t('ui.strength0')}</small>}
        </span>
      );
    }

    const choose = () => onPick(note);
    const focus = () => remember(id);
    const value = intensity?.values?.[id];
    return (
      <Button
        key={id}
        className={s.choice}
        data-aroma={id}
        data-strength-id={id}
        aria-pressed={picked}
        onClick={choose}
        onFocus={focus}
      >
        {label}
        {value && (
          <small aria-label={intensityLabel(t, value)?.label} data-intensity={value}>
            {value}
          </small>
        )}
      </Button>
    );
  });

  return (
    <PaperDialog open title={group.label(i18n.language)} closeLabel={t('ui.close')} onClose={close}>
      <div className={s.choices} {...editor.handlers}>
        {choices}
        {editor.overlay}
      </div>
    </PaperDialog>
  );
}
