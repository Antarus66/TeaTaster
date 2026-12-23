import { Circle, Layers, Radar } from 'lucide-react';
import type { ComponentPropsWithRef } from 'react';
import { Button, classes } from './atoms';
import s from './ProfileControls.module.css';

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

export function Tabs<Value extends string>({
  id,
  label,
  placement,
  items,
  value,
  onChange,
  className,
}: TabsProps<Value>) {
  return (
    <div role="tablist" aria-label={label} className={classes(s.tabs, s[placement], className)}>
      {items.map((item, index) => {
        const selected = item.value === value;
        const Glyph = item.icon && icons[item.icon];
        return (
          <Button
            key={item.value}
            id={id + '-tab-' + item.value}
            role="tab"
            aria-selected={selected}
            aria-controls={id + '-panel'}
            tabIndex={selected ? 0 : -1}
            className={s.action}
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              if (!selected) onChange(item.value);
            }}
            onKeyDown={(event) => {
              if (event.altKey || event.ctrlKey || event.metaKey) return;
              const count = items.length;
              let next: number;
              switch (event.key) {
                case 'ArrowLeft':
                  next = (index + count - 1) % count;
                  break;
                case 'ArrowRight':
                  next = (index + 1) % count;
                  break;
                case 'Home':
                  next = 0;
                  break;
                case 'End':
                  next = count - 1;
                  break;
                default:
                  return;
              }
              event.preventDefault();
              const target = items[next].value;
              event.currentTarget.ownerDocument.getElementById(id + '-tab-' + target)?.focus();
              if (value !== target) onChange(target);
            }}
          >
            {Glyph && <Glyph aria-hidden="true" size={item.icon === 'wheel' ? 16 : 17} />}
            {item.label}
          </Button>
        );
      })}
    </div>
  );
}

// One persistent panel can host a transitioning scene or a scrollable list.
export function TabPanel({
  id,
  value,
  className,
  ...props
}: ComponentPropsWithRef<'div'> & { id: string; value: string }) {
  return (
    <div
      tabIndex={0}
      {...props}
      role="tabpanel"
      id={id + '-panel'}
      aria-labelledby={id + '-tab-' + value}
      className={classes(s.content, className)}
    />
  );
}
