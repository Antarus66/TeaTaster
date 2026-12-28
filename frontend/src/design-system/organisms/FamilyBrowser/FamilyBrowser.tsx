import { useLayoutEffect, useMemo, useRef, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/design-system/elements/actions/Button';
import { Select } from '@/design-system/elements/fields/Select';
import { useIntensity, type Editor } from '@/design-system/organisms/AromaCircle/useIntensity';
import { useFlowingInspection } from '@/design-system/organisms/FamilyBrowser/FlowingProvider';
import { AromaTree, type Aroma } from '@/shared/models/wheel';

import styles from '@/design-system/organisms/FamilyBrowser/FamilyBrowser.module.css';

type Props = {
  tree: AromaTree;
  selected: readonly string[];
  onPick?: (note: Aroma) => void;
  intensity?: Editor;
  hideOverview?: boolean;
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
  const { open, close, groupId } = useFlowingInspection();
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

  const inspect = () => (groupId === group.id ? close() : open(group.id));

  return (
    <div
      role="group"
      aria-label={label}
      aria-current={group.id === groupId}
      className={styles.group}
    >
      <Button
        variant="quiet"
        className={styles.caption}
        aria-pressed={group.id === groupId}
        onClick={inspect}
      >
        {label}
      </Button>
      <div className={styles.notes}>{notes}</div>
    </div>
  );
}

export function FamilyBrowser({ tree, selected, onPick, intensity, hideOverview }: Props) {
  const { t, i18n } = useTranslation();
  const { groupId, lastGroupId, open, close } = useFlowingInspection();
  const families = categories(tree);
  const family = families.find((item) => item.children.some((group) => group.id === groupId));
  const choices = useMemo(() => tree.leaves(), [tree]);
  const editor = useIntensity(choices, intensity);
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
  }, [groupId, i18n.language]);

  if (hideOverview && !family) return null;

  function choose(event: ChangeEvent<HTMLSelectElement>) {
    const target = families.find((item) => item.id === event.target.value);

    if (!target) return close();

    const groups = categories(target);
    const next = groups.find((group) => group.id === lastGroupId) ?? groups[0];

    if (next) open(next.id, event.currentTarget);
  }

  const options = families.map((item) => (
    <option key={item.id} value={item.id}>
      {item.label(i18n.language)}
    </option>
  ));
  const groups =
    family &&
    categories(family).map((group) => (
      <Choices key={group.id} group={group} selected={selected} onPick={onPick} />
    ));

  return (
    <div className={styles.browser} data-family-browser="">
      <label className={styles.title}>
        {t('familyBrowser.label')}
        <Select className={styles.select} value={family?.id ?? ''} onChange={choose}>
          <option value="">{t('familyBrowser.all')}</option>
          {options}
        </Select>
      </label>
      {family && (
        <div ref={list} className={styles.list} {...editor.handlers}>
          {groups}
          {editor.overlay}
        </div>
      )}
    </div>
  );
}
