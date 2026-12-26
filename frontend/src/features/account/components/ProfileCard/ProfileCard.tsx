import { useTranslation } from 'react-i18next';
import React from 'react';

import { ProfileAvatar } from '@/design-system/overlays';

import type User from '@/features/account/types/User';

import styles from '@/features/account/components/ProfileCard/ProfileCard.module.css';

interface ProfileCardProps {
  user: User;
}

const ProfileCard: React.FC<ProfileCardProps> = ({ user }) => {
  const { t } = useTranslation();
  const name = user.name || t('navbar.noname');
  const image = user.image || undefined; // The MUI Avatar doesn't accept null

  return (
    <div className={styles.profileCard}>
      <ProfileAvatar
        sx={{ width: 36, height: 36, bgcolor: 'var(--tt-color-avatar)' }}
        alt={name}
        src={image}
      />
      <div className={styles.userInfo}>
        <div className={styles.name}>{name}</div>
        {user.email && <div className={styles.email}>{user.email}</div>}
      </div>
    </div>
  );
};

export default ProfileCard;
