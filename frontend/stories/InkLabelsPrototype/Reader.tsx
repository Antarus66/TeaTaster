import { useTranslation } from 'react-i18next';
import { Button, IconButton, PaperDialog } from '@/design-system';
import { AromaTree } from '@/shared/models/wheel';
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

type ReaderProps = Options & {
  family: AromaTree;
  compact: boolean;
  open: (group: AromaTree) => void;
  choose: (family: AromaTree) => void;
};

export function Reader({ family, compact, open, choose, ...options }: ReaderProps) {
  const { t } = useTranslation();
  const close = () => choose(family);
  const rows = family.children.map((node) => {
    if (!(node instanceof AromaTree)) return null;

    const label = node.label(options.language);
    const show = () => open(node);
    const bar = { borderColor: node.getColor() };
    return compact ? (
      <Button key={node.id} style={bar} className={s.name} onClick={show}>
        {label}
      </Button>
    ) : (
      <section key={node.id}>
        <strong style={bar}>{label}</strong>
        <Choices group={node} {...options} />
      </section>
    );
  });
  return (
    <div className={s.reader} data-small={compact} data-family={family.id}>
      <div className={s.inner}>
        <header>
          {family.label(options.language)}
          <IconButton glyph="X" compact aria-label={t('ui.close')} onClick={close} />
        </header>
        {rows}
      </div>
    </div>
  );
}
