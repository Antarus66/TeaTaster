import { useSession } from '../../session';
import { Avatar, Button, IconButton, Tooltip } from '@mui/material';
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

  if (failed) return <Button onClick={refresh}>{t('ui.retrySession')}</Button>;
  if (user === undefined) return null;
  if (user) {
    const name = user.name || (t('navbar.noname') as string);
    const avatarImage = user.image || undefined;

    return (
      <>
        <Tooltip className={className} title={t('navbar.profile-menu') as string}>
          <IconButton onClick={handleOpenProfileMenu} sx={{ p: 0 }}>
            <Avatar alt={name} src={avatarImage} />
          </IconButton>
        </Tooltip>
        <ProfileMenu
          anchorEl={anchorElUser}
          onClose={handleCloseProfileMenu}
          UserCard={<ProfileCard user={user} />}
        />
      </>
    );
  }

  return (
    <Button color="inherit" onClick={handleSignin}>
      {t('navbar.signin')}
    </Button>
  );
};

export default LoginControls;
