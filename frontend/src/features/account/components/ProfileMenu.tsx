import React from 'react';
import { useTranslation } from 'react-i18next';

import { MenuItem } from '@/design-system/overlays';
import { Menu } from '@/design-system';

import { useSession } from '@/features/account/hooks/useSession';

import navigationStyles from '@/design-system/styles/layout/navigation.module.css';

interface ProfileMenuProps {
  anchorEl: Element | null;
  onClose: (e: React.MouseEvent<HTMLElement>) => void;
  UserCard: React.ReactNode;
}

const ProfileMenu: React.FC<ProfileMenuProps> = ({ anchorEl, onClose, UserCard }) => {
  const { t } = useTranslation();

  const { logout } = useSession();
  const handleSignout = (event: React.MouseEvent<HTMLElement>) => {
    event.preventDefault();
    logout();
    onClose(event);
  };

  return (
    <Menu
      slotProps={{
        paper: { className: `account ${navigationStyles.account}` },
        list: { disablePadding: true },
      }}
      id="menu-appbar"
      anchorEl={anchorEl}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'right',
      }}
      keepMounted
      transformOrigin={{
        vertical: 'top',
        horizontal: 'right',
      }}
      open={Boolean(anchorEl)}
      onClose={onClose}
    >
      {UserCard}
      <MenuItem onClick={handleSignout}>
        <span>{t('navbar.signout')}</span>
      </MenuItem>
    </Menu>
  );
};

export default ProfileMenu;
