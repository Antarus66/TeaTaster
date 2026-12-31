import React from 'react';
import { useTranslation } from 'react-i18next';

import { MenuTrigger, ProfileAvatar } from '@/design-system/overlays';
import { Button } from '@/design-system';

import { useSession } from '@/features/account/hooks/useSession';
import { useSignInProviders } from '@/features/account/hooks/session/useSignInProviders';
import { RegistrationContext } from '@/features/account/hooks/contexts/registrationContext';
import ProfileMenu, { type ProfileNavigation } from '@/features/account/components/ProfileMenu';
import ProfileCard from '@/features/account/components/ProfileCard/ProfileCard';

type LoginControlsProps = ProfileNavigation & { className: string };

const LoginControls: React.FC<LoginControlsProps> = ({
  className,
  nativeLinks,
  currentPage,
  onNavigateSettings,
}) => {
  const { user, login, failed, refresh, emailActions } = useSession();
  const providers = useSignInProviders();
  const review = React.useContext(RegistrationContext);
  const { t } = useTranslation();
  const [menuAnchor, setMenuAnchor] = React.useState<null | HTMLElement>(null);

  if (failed) {
    return (
      <Button className="btn" onClick={refresh}>
        {t('ui.retrySession')}
      </Button>
    );
  }

  if (user === undefined || review?.data.user === null) return null;

  if (user) {
    const name = user.name || t('navbar.noname');
    const avatarImage = user.image || undefined;

    const openMenu = (event: React.MouseEvent<HTMLButtonElement>) =>
      setMenuAnchor(event.currentTarget);

    const closeMenu = () => setMenuAnchor(null);

    return (
      <>
        <MenuTrigger
          className={className}
          aria-label={t('navbar.profile-menu')}
          aria-haspopup="menu"
          aria-expanded={!!menuAnchor}
          onClick={openMenu}
          sx={{ p: 0 }}
        >
          <ProfileAvatar
            sx={{ width: 32, height: 32, bgcolor: 'var(--tt-color-avatar)' }}
            alt={name}
            src={avatarImage}
          />
        </MenuTrigger>

        <ProfileMenu
          anchorEl={menuAnchor}
          nativeLinks={nativeLinks}
          currentPage={currentPage}
          onNavigateSettings={onNavigateSettings}
          onClose={closeMenu}
          UserCard={<ProfileCard user={user} />}
        />
      </>
    );
  }

  if (!providers.length && !emailActions?.signIn) return null;

  return (
    <Button className="btn" color="inherit" onClick={login}>
      {t('navbar.signin')}
    </Button>
  );
};

export default LoginControls;
