import { useState, type MouseEvent } from 'react';
import { Menu } from '@/design-system/portals';
import { LanguageIcon, MenuItem, MenuTrigger, Tooltip } from '@/design-system/overlays';
import type { Language } from '@/shared/i18n/format';

type Props = {
  label: string;
  value: Language;
  options: readonly { key: Language; name: string; lang: string }[];
  onSelect: (language: Language) => void;
};

export function LanguagePicker({ label, value, options, onSelect }: Props) {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);

  const open = (event: MouseEvent<HTMLButtonElement>) => setAnchor(event.currentTarget);
  const close = () => setAnchor(null);

  const items = options.map(({ key, name, lang }) => {
    const active = value === key;

    const choose = () => {
      close();
      onSelect(key);
    };

    return (
      <MenuItem
        key={key}
        lang={lang}
        selected={active}
        aria-current={active}
        onClick={choose}
        style={{ minHeight: 'var(--tt-size-target)', gap: 'var(--tt-space-24)' }}
      >
        {name}
        <span aria-hidden style={{ marginInlineStart: 'auto' }}>
          {active ? '✓' : ''}
        </span>
      </MenuItem>
    );
  });

  return (
    <>
      <Tooltip title={label}>
        <MenuTrigger
          color="inherit"
          size="small"
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={!!anchor}
          aria-controls={anchor ? 'basic-menu' : undefined}
          onClick={open}
          sx={{ width: 'var(--tt-size-target)', height: 'var(--tt-size-target)' }}
        >
          <LanguageIcon fontSize="small" />
        </MenuTrigger>
      </Tooltip>
      <Menu
        id="basic-menu"
        anchorEl={anchor}
        open={!!anchor}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ list: { 'aria-label': label } }}
      >
        {items}
      </Menu>
    </>
  );
}
