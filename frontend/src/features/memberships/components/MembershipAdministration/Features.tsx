import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Input, Text } from '@/design-system';
import type {
  GrantPage,
  Matrix,
  MembershipAdministrationApi,
  Versioned,
} from '@/features/memberships/types/administration.types';
import styles from '@/features/memberships/components/MembershipAdministration/MembershipAdministration.module.css';
import { PlanEditor } from '@/features/memberships/components/PlanEditor/PlanEditor';
import { PlanMatrix } from '@/features/memberships/components/PlanMatrix/PlanMatrix';

type Props = { api: MembershipAdministrationApi };
export function Features({ api }: Props) {
  const { t } = useTranslation();
  const [snapshot, setSnapshot] = useState<Versioned<Matrix>>();
  const [draft, setDraft] = useState<Matrix>();
  const [query, setQuery] = useState('');
  const [plans, setPlans] = useState<Matrix['plans']>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const sequence = useRef(0);
  const load = useCallback(async () => {
    const request = ++sequence.current;
    setBusy(true);
    try {
      const [result, available] = await Promise.all([api.readMatrix(), api.readPlans()]);

      if (request !== sequence.current) return;

      setPlans(available);
      setSnapshot(result);
      setDraft(result.data);
      setStatus('');
    } catch {
      if (request === sequence.current) setStatus('membershipAdmin.loadError');
    } finally {
      if (request === sequence.current) setBusy(false);
    }
  }, [api]);
  useEffect(() => {
    let active = true;
    const currentSequence = sequence;
    queueMicrotask(() => {
      if (active) void load();
    });
    return () => {
      active = false;
      currentSequence.current++;
    };
  }, [load]);
  function change(feature: string, key: string, enabled: boolean) {
    setDraft(
      (current) =>
        current && {
          ...current,
          plans: current.plans.map((plan) =>
            plan.key === key
              ? {
                  ...plan,
                  benefits: enabled
                    ? [...plan.benefits, feature]
                    : plan.benefits.filter((name) => name !== feature),
                }
              : plan,
          ),
        },
    );
    setStatus('');
  }
  function discard() {
    setDraft(snapshot?.data);
    setStatus('');
  }
  async function save() {
    if (!snapshot || !draft || busy) return;

    const request = ++sequence.current;
    setBusy(true);
    try {
      const result = await api.saveMatrix(
        { plans: draft.plans.map(({ key, benefits }) => ({ key, benefits })) },
        snapshot.tag,
      );

      if (request !== sequence.current) return;

      setSnapshot(result);
      setDraft(result.data);
      setStatus('membershipAdmin.saved');
    } catch {
      if (request === sequence.current) setStatus('membershipAdmin.saveError');
    } finally {
      if (request === sequence.current) setBusy(false);
    }
  }

  if (!draft || !snapshot) {
    return (
      <>
        <Text role="status">{t(status || 'ui.loading')}</Text>
        {status && <Button onClick={load}>{t('ui.retry')}</Button>}
      </>
    );
  }

  const features = draft.features.map((key) => ({
    key,
    label: key === 'premium_wheels' ? t('membership.premiumWheels') : key,
    enabled: Object.fromEntries(draft.plans.map((plan) => [plan.key, plan.benefits.includes(key)])),
  }));
  const dirty = JSON.stringify(draft) !== JSON.stringify(snapshot.data);
  const columnPlans = draft.plans.map(({ key, name }) => ({ key, label: name }));
  return (
    <>
      {!dirty && !busy && <PlanEditor api={api} plans={plans} refreshed={load} />}
      <Text>{t('membershipAdmin.applyExisting')}</Text>
      <PlanMatrix
        caption={t('membershipAdmin.benefits')}
        featureLabel={t('membershipAdmin.feature')}
        searchLabel={t('membershipAdmin.findFeature')}
        saveLabel={t('membershipAdmin.save')}
        discardLabel={t('membershipAdmin.discard')}
        emptyLabel={t('membershipAdmin.noFeatures')}
        query={query}
        plans={columnPlans}
        features={features}
        dirty={dirty}
        busy={busy}
        message={status ? t(status) : undefined}
        search={setQuery}
        change={change}
        save={save}
        discard={discard}
      />
      {status === 'membershipAdmin.saveError' && (
        <Button onClick={load}>{t('membershipAdmin.reload')}</Button>
      )}
    </>
  );
}
