import { useState, type MouseEvent } from 'react';
import type { StoryObj } from '@storybook/nextjs-vite';
import { expect, within } from 'storybook/test';
import { useTranslation } from 'react-i18next';

import * as O from '@/design-system/overlays';
import { Button, Menu } from '@/design-system';

import navigationStyles from '@/design-system/styles/layout/navigation.module.css';

const meta = { title: 'Organisms/Overlays' };

export default meta;

export function Drawer() {
  const { t } = useTranslation();
  const [open, set] = useState(false);

  const openDrawer = () => set(true);

  const closeDrawer = () => set(false);

  return (
    <>
      <O.MenuTrigger aria-expanded={open} aria-label={t('ui.menu')} onClick={openDrawer}>
        <O.MenuIcon />
      </O.MenuTrigger>
      <O.Drawer
        open={open}
        onClose={closeDrawer}
        slotProps={{ paper: { className: `drawer ${navigationStyles.drawer}` } }}
      >
        <Button onClick={closeDrawer}>{t('ui.close')}</Button>
      </O.Drawer>
    </>
  );
}

export function ProfileAvatar() {
  return <O.ProfileAvatar alt="Pat">P</O.ProfileAvatar>;
}

function AccountActions() {
  const { t } = useTranslation();
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const open = (event: MouseEvent<HTMLButtonElement>) => setAnchor(event.currentTarget);
  const close = () => setAnchor(null);
  const label = t('navbar.profile-menu');

  return (
    <>
      <Button aria-haspopup="menu" aria-expanded={!!anchor} onClick={open}>
        {label}
      </Button>
      <Menu
        open={!!anchor}
        anchorEl={anchor}
        onClose={close}
        slotProps={{
          paper: { className: navigationStyles.account },
          list: { disablePadding: true, 'aria-label': label },
        }}
      >
        <O.MenuItem onClick={close}>{t('memberAccount.title')}</O.MenuItem>
        <O.MenuItem aria-current="page" onClick={close}>
          {t('settings.title')}
        </O.MenuItem>
        <O.MenuItem className={navigationStyles.signOut} onClick={close}>
          {t('navbar.signout')}
        </O.MenuItem>
      </Menu>
    </>
  );
}

export const CurrentDestination: StoryObj = {
  render: () => <AccountActions />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button'));
    const items = await within(document.body).findAllByRole('menuitem');
    await userEvent.keyboard('{ArrowDown}');
    await expect(items[1]).toHaveFocus();
    await expect(items[1]).toHaveAttribute('aria-current', 'page');
  },
};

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
