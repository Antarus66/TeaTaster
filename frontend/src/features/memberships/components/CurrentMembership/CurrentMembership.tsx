import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert } from '@/design-system';
import { MembershipCard } from '@/features/memberships/components/MembershipCard/MembershipCard';
import { tastingDate } from '@/shared/i18n/format';

import type { Membership } from '@/features/memberships/types/session.types';

export function CurrentMembership({
  value: membership,
  refresh,
}: {
  value: Membership;
  refresh: () => void;
}) {
  const { t, i18n } = useTranslation();
  const [now, setNow] = useState(Date.now);
  const end = membership?.ends_at;
  const refreshedEnd = useRef<string | null>(null);
  const expired = Boolean(end && Date.parse(end) <= now);
  useEffect(() => {
    if (!end) return;

    const delay = Date.parse(end) - Date.now();

    if (delay <= 0) {
      if (refreshedEnd.current !== end) {
        refreshedEnd.current = end;
        refresh();
      }

      return;
    }

    const maximumDelay = 2147483647;
    const timer = window.setTimeout(
      () => {
        setNow(Date.now());

        if (delay + 100 <= maximumDelay) {
          refreshedEnd.current = end;
          refresh();
        }
      },
      Math.min(delay + 100, maximumDelay),
    );
    return () => window.clearTimeout(timer);
  }, [end, now, refresh]);

  if (expired) return <Alert role="status">{t('membership.unavailable')}</Alert>;

  const benefits = membership.benefits.map((benefit) =>
    benefit === 'premium_wheels' ? t('membership.premiumWheels') : benefit,
  );
  const duration = membership.ends_at
    ? t('membership.until', { date: tastingDate(membership.ends_at, i18n.language) })
    : t(membership.key === 'free' ? 'membership.free' : 'membership.lifetime');
  const fallback =
    membership.ends_at && membership.fallback
      ? t('membership.fallback', { plan: membership.fallback })
      : undefined;
  return (
    <MembershipCard
      title={t('membership.title')}
      plan={membership.name}
      duration={duration}
      benefits={benefits}
      fallback={fallback}
    />
  );
}
