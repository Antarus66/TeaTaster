import { useTranslation } from 'react-i18next';
import { Button, PaperDialog } from '@/design-system';
import type { AromaTree } from '@/shared/models/wheel';
import s from '@stories/InkLabelsPrototype/InkLabels.module.css';

type Options = {
  language: string;
  selected: string[];
  pick: (id: string) => void;
};

function Choices({ group, language, selected, pick }: Options & { group: AromaTree }) {
  const choices = group.leaves().map((leaf) => {
    const toggle = () => pick(leaf.id);
    return (
      <Button
        key={leaf.id}
        className={s.choice}
        data-aroma={leaf.id}
        aria-pressed={selected.includes(leaf.id)}
        onClick={toggle}
      >
        {leaf.label(language)}
      </Button>
    );
  });
  return <div className={s.choices}>{choices}</div>;
}

export function GroupDialog({
  group,
  close,
  ...options
}: Options & { group: AromaTree; close: () => void }) {
  const { t } = useTranslation();
  return (
    <PaperDialog
      open
      title={group.label(options.language)}
      closeLabel={t('ui.close')}
      onClose={close}
    >
      <div className={s.dialog}>
        <Choices group={group} {...options} />
      </div>
    </PaperDialog>
  );
}
