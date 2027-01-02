import type React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

import { MenuItem } from '@/design-system/overlays';
import { Menu } from '@/design-system';

import { useSession } from '@/features/account/hooks/useSession';

import navigationStyles from '@/design-system/styles/layout/navigation.module.css';

export interface ProfileNavigation {
  nativeLinks?: boolean;
  currentPage: string;
  onNavigateSettings: React.MouseEventHandler<HTMLAnchorElement>;
}

interface ProfileMenuProps extends ProfileNavigation {
  anchorEl: Element | null;
  onClose: () => void;
  UserCard: React.ReactNode;
}

const ProfileMenu: React.FC<ProfileMenuProps> = ({
  anchorEl,
  onClose,
  UserCard,
  nativeLinks,
  currentPage,
  onNavigateSettings,
}) => {
  const { t } = useTranslation();
  const { user, logout } = useSession();
  const isAdmin = user?.role === 'admin';

  const openSettings = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClose();
    onNavigateSettings(event);
  };

  const handleSignout = () => {
    onClose();
    logout();
  };

  return (
    <Menu
      slotProps={{
        paper: { className: `account ${navigationStyles.account}` },
        list: {
          disablePadding: true,
          'aria-label': t('navbar.profile-menu'),
          subheader: <li role="presentation">{UserCard}</li>,
        },
      }}
      id="menu-appbar"
      anchorEl={anchorEl}
      disableAutoFocusItem={!isAdmin}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'right',
      }}
      transformOrigin={{
        vertical: 'top',
        horizontal: 'right',
      }}
      open={Boolean(anchorEl)}
      onClose={onClose}
    >
      {isAdmin && (
        <MenuItem component="a" href="/admin/tea/wheel/availability/" onClick={onClose}>
          {t('navbar.administration')}
        </MenuItem>
      )}
      {isAdmin && (
        <MenuItem
          component={nativeLinks ? 'a' : Link}
          href="/administration/memberships"
          onClick={onClose}
        >
          {t('membershipAdmin.title')}
        </MenuItem>
      )}
      <MenuItem
        component={nativeLinks ? 'a' : Link}
        href="/account"
        aria-current={currentPage === '/account' ? 'page' : undefined}
        onClick={onClose}
      >
        {t('memberAccount.title')}
      </MenuItem>
      <MenuItem
        component={nativeLinks ? 'a' : Link}
        href="/settings"
        aria-current={currentPage === '/settings' ? 'page' : undefined}
        onClick={openSettings}
      >
        {t('settings.title')}
      </MenuItem>
      <MenuItem className={navigationStyles.signOut} onClick={handleSignout}>
        {t('navbar.signout')}
      </MenuItem>
    </Menu>
  );
};

export default ProfileMenu;
