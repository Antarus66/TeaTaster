import { useLayoutEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/design-system/elements/actions/Button';
import { useRememberFocus } from '@/design-system/organisms/AromaCircle/categories/useWheelFocus';
import { useIntensity, type Editor } from '@/design-system/organisms/AromaCircle/useIntensity';
import { useFlowingInspection } from '@/design-system/organisms/FamilyBrowser/FlowingProvider';
import { AromaTree, type Aroma } from '@/shared/models/wheel';

import styles from '@/design-system/organisms/FamilyBrowser/FamilyBrowser.module.css';

type Props = {
  tree: AromaTree;
  selected: readonly string[];
  onPick?: (note: Aroma) => void;
  intensity?: Editor;
};

function categories(parent: AromaTree) {
  return parent.children.filter((node) => node instanceof AromaTree);
}

function Choices({
  group,
  selected,
  onPick,
}: Pick<Props, 'selected' | 'onPick'> & { group: AromaTree }) {
  const { t, i18n } = useTranslation();
  const { open, groupId } = useFlowingInspection();
  const label = group.label(i18n.language);

  const notes = group.leaves().map((note) => {
    const name = note.label(i18n.language);
    const picked = selected.includes(note.id);

    if (!onPick) {
      return (
        <span key={note.id} className={styles.reading} data-picked={picked}>
          {picked ? t('ui.selected', { label: name }) : name}
        </span>
      );
    }

    const choose = () => {
      open(group.id);
      onPick(note);
    };

    return (
      <Button
        key={note.id}
        variant={picked ? 'primary' : 'quiet'}
        className={styles.note}
        aria-pressed={picked}
        data-strength-id={note.id}
        onClick={choose}
      >
        {name}
      </Button>
    );
  });

  return (
    <div
      role="group"
      aria-label={label}
      aria-current={group.id === groupId}
      className={styles.group}
    >
      <strong className={styles.caption}>{label}</strong>
      <div className={styles.notes}>{notes}</div>
    </div>
  );
}

export function FamilyBrowser({ tree, selected, onPick, intensity }: Props) {
  const { i18n } = useTranslation();
  const { groupId, list: compact } = useFlowingInspection();
  const families = categories(tree);
  const family = families.find((item) => item.children.some((group) => group.id === groupId));
  const choices = useMemo(() => tree.leaves(), [tree]);
  const editor = useIntensity(choices, intensity);
  const { events } = useRememberFocus();
  const list = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const box = list.current;
    const active = box?.querySelector('[aria-current=true]');

    if (!box || !active) return;

    const bounds = box.getBoundingClientRect();
    const row = active.getBoundingClientRect();

    if (row.top < bounds.top || row.bottom > bounds.bottom) {
      box.scrollTop += row.top - bounds.top;
    }
  }, [compact, groupId, i18n.language]);

  if (!compact || !family) return null;

  const groups = categories(family).map((group) => (
    <Choices key={group.id} group={group} selected={selected} onPick={onPick} />
  ));

  return (
    <div className={styles.browser} data-family-browser="" {...events}>
      <div
        ref={list}
        role="region"
        aria-label={family.label(i18n.language)}
        tabIndex={onPick ? undefined : 0}
        className={styles.list}
        {...editor.handlers}
      >
        {groups}
        {editor.overlay}
      </div>
    </div>
  );
}
