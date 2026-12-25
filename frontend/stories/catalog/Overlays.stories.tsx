import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import * as O from '@/design-system/overlays';
import { Button } from '@/design-system';

const meta = { title: 'Organisms/Overlays' };

export default meta;

export function Drawer() {
  const { t } = useTranslation();
  const [open, set] = useState(false);

  return (
    <>
      <O.MenuTrigger aria-expanded={open} aria-label={t('ui.menu')} onClick={() => set(true)}>
        <O.MenuIcon />
      </O.MenuTrigger>
      <O.Drawer
        open={open}
        onClose={() => set(false)}
        slotProps={{ paper: { className: 'drawer' } }}
      >
        <Button onClick={() => set(false)}>{t('ui.close')}</Button>
      </O.Drawer>
    </>
  );
}

export function ProfileAvatar() {
  return <O.ProfileAvatar alt="Pat">P</O.ProfileAvatar>;
}

export function Tooltip() {
  const { t } = useTranslation();

  return (
    <O.Tooltip title={t('navbar.change-language')}>
      <O.MenuTrigger aria-label={t('navbar.change-language')}>
        <O.LanguageIcon />
      </O.MenuTrigger>
    </O.Tooltip>
  );
}
