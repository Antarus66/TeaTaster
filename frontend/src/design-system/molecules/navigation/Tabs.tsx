import { Circle, Layers, Radar } from 'lucide-react';

import { Button } from '@/design-system/elements/actions/Button';
import { classes } from '@/design-system/utils/classes';

import s from '@/design-system/styles/profileControls.module.css';

const icons = { wheel: Circle, plan: Radar, tower: Layers };

type TabsProps<Value extends string> = {
  id: string;
  label: string;
  placement: 'header' | 'panel';
  items: readonly { value: Value; label: string; icon?: keyof typeof icons }[];
  value: Value;
  onChange: (value: Value) => void;
  className?: string;
};

function tabDestination(key: string, index: number, count: number): number | undefined {
  switch (key) {
    case 'ArrowLeft':
      return (index + count - 1) % count;
    case 'ArrowRight':
      return (index + 1) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return undefined;
  }
}

export function Tabs<Value extends string>({
  id,
  label,
  placement,
  items,
  value,
  onChange,
  className,
}: TabsProps<Value>) {
  const tabs = items.map((item, index) => {
    const selected = item.value === value;
    const Glyph = item.icon && icons[item.icon];

    const selectTab = (event: React.MouseEvent<HTMLButtonElement>) => {
      event.currentTarget.focus({ preventScroll: true });

      if (!selected) onChange(item.value);
    };

    const navigateTabs = (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;

      const next = tabDestination(event.key, index, items.length);

      if (next === undefined) return;

      event.preventDefault();
      const target = items[next].value;
      event.currentTarget.ownerDocument.getElementById(id + '-tab-' + target)?.focus();

      if (value !== target) onChange(target);
    };

    return (
      <Button
        key={item.value}
        id={id + '-tab-' + item.value}
        role="tab"
        aria-selected={selected}
        aria-controls={id + '-panel'}
        tabIndex={selected ? 0 : -1}
        className={s.action}
        onClick={selectTab}
        onKeyDown={navigateTabs}
      >
        {Glyph && <Glyph aria-hidden="true" size={item.icon === 'wheel' ? 16 : 17} />}
        {item.label}
      </Button>
    );
  });

  return (
    <div role="tablist" aria-label={label} className={classes(s.tabs, s[placement], className)}>
      {tabs}
    </div>
  );
}
