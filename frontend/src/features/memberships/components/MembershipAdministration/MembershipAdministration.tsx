import { useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { InvitationManagement } from '@/features/memberships/components/InvitationManagement/InvitationManagement';
import { Heading, Select } from '@/design-system';
import type { MembershipAdministrationApi } from '@/features/memberships/types/administration.types';
import { Features } from '@/features/memberships/components/MembershipAdministration/Features';
import { Grants } from '@/features/memberships/components/MembershipAdministration/Grants';
import styles from '@/features/memberships/components/MembershipAdministration/MembershipAdministration.module.css';

type Props = { api: MembershipAdministrationApi };
export function MembershipAdministration({ api }: Props) {
  const { t } = useTranslation();
  const [section, setSection] = useState('plans');
  function choose(event: ChangeEvent<HTMLSelectElement>) {
    setSection(event.currentTarget.value);
  }
  return (
    <main className={styles.layout}>
      <Heading level={1}>{t('membershipAdmin.title')}</Heading>
      <Select aria-label={t('membershipAdmin.section')} value={section} onChange={choose}>
        <option value="plans">{t('membershipAdmin.plans')}</option>
        <option value="grants">{t('membershipAdmin.grants')}</option>
        <option value="invitations">{t('membershipAdmin.invitations')}</option>
      </Select>
      {section === 'plans' ? (
        <Features api={api} />
      ) : section === 'grants' ? (
        <Grants api={api} />
      ) : (
        <InvitationManagement api={api} />
      )}
    </main>
  );
}
