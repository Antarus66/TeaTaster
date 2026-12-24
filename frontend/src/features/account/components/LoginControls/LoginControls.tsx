import { MenuTrigger, ProfileAvatar } from '@/design-system/overlays';
import { Button } from '@/design-system';
import { useSession } from '../../hooks/session';
import React from 'react';
import { useTranslation } from 'react-i18next';
import ProfileMenu from '../ProfileMenu/ProfileMenu';
import ProfileCard from '../ProfileCard/ProfileCard';

const LoginControls: React.FC<{ className: string }> = ({ className }) => {
  const { user, login, failed, refresh } = useSession();
  const { t } = useTranslation();
  const [anchorElUser, setAnchorElUser] = React.useState<null | HTMLElement>(null);

  const handleOpenProfileMenu = (e: React.MouseEvent<HTMLElement>) => {
    setAnchorElUser(e.currentTarget);
  };

  const handleCloseProfileMenu = (e: React.MouseEvent<HTMLElement>) => {
    setAnchorElUser(null);
  };

  const handleSignin = (event: React.MouseEvent<HTMLElement>) => {
    login();
  };

  if (failed)
    return (
      <Button className="btn" onClick={refresh}>
        {t('ui.retrySession')}
      </Button>
    );
  if (user === undefined) return null;
  if (user) {
    const name = user.name || (t('navbar.noname') as string);
    const avatarImage = user.image || undefined;

    return (
      <>
        <MenuTrigger
          className={className}
          aria-label={t('navbar.profile-menu')}
          aria-expanded={!!anchorElUser}
          onClick={handleOpenProfileMenu}
          sx={{ p: 0 }}
        >
          <ProfileAvatar
            sx={{ width: 32, height: 32, bgcolor: 'var(--tt-color-avatar)' }}
            alt={name}
            src={avatarImage}
          />
        </MenuTrigger>

        <ProfileMenu
          anchorEl={anchorElUser}
          onClose={handleCloseProfileMenu}
          UserCard={<ProfileCard user={user} />}
        />
      </>
    );
  }

  return (
    <Button className="btn" color="inherit" onClick={handleSignin}>
      {t('navbar.signin')}
    </Button>
  );
};

export default LoginControls;
