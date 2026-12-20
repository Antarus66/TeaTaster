import { useSession } from '../../session';
import { Avatar, IconButton } from '@mui/material';
import React from 'react';
import { useTranslation } from 'react-i18next';
import ProfileMenu from './ProfileMenu';
import ProfileCard from './ProfileCard';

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
      <button className="btn" onClick={refresh}>
        {t('ui.retrySession')}
      </button>
    );
  if (user === undefined) return null;
  if (user) {
    const name = user.name || (t('navbar.noname') as string);
    const avatarImage = user.image || undefined;

    return (
      <>
        <IconButton
          className={className}
          aria-label={t('navbar.profile-menu')}
          aria-expanded={!!anchorElUser}
          onClick={handleOpenProfileMenu}
          sx={{ p: 0 }}
        >
          <Avatar sx={{ width: 32, height: 32, bgcolor: '#8c8678' }} alt={name} src={avatarImage} />
        </IconButton>

        <ProfileMenu
          anchorEl={anchorElUser}
          onClose={handleCloseProfileMenu}
          UserCard={<ProfileCard user={user} />}
        />
      </>
    );
  }

  return (
    <button className="btn" color="inherit" onClick={handleSignin}>
      {t('navbar.signin')}
    </button>
  );
};

export default LoginControls;
