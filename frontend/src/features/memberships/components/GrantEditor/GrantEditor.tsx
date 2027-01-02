import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Checkbox, Input, Select, Text } from '@/design-system';
import type {
  Grant,
  MembershipAdministrationApi,
  Plan,
} from '@/features/memberships/types/administration.types';
import styles from '@/features/memberships/components/GrantEditor/GrantEditor.module.css';

type Props = {
  api: MembershipAdministrationApi;
  plans: readonly Plan[];
  grant?: Grant;
  done: () => void;
};
export function GrantEditor({ api, plans, grant, done }: Props) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [members, setMembers] = useState<{ id: string; name: string }[]>([]);
  const [more, setMore] = useState(false);
  const [identity, setIdentity] = useState(grant?.identity ?? '');
  const [plan, setPlan] = useState(grant?.plan ?? '');
  const [end, setEnd] = useState('');
  const [lifetime, setLifetime] = useState(true);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const retry = useRef<{ signature: string; id: string; start: string } | undefined>(undefined);
  function queryChange(e: ChangeEvent<HTMLInputElement>) {
    setQuery(e.currentTarget.value);
    setIdentity('');
    setMembers([]);
  }
  function pickMember(e: ChangeEvent<HTMLSelectElement>) {
    setIdentity(e.currentTarget.value);
  }
  function pickPlan(e: ChangeEvent<HTMLSelectElement>) {
    setPlan(e.currentTarget.value);
  }
  function setExpiry(e: ChangeEvent<HTMLInputElement>) {
    setEnd(e.currentTarget.value);
  }
  function toggleLifetime(e: ChangeEvent<HTMLInputElement>) {
    setLifetime(e.currentTarget.checked);
  }
  function changeReason(e: ChangeEvent<HTMLInputElement>) {
    setReason(e.currentTarget.value);
  }
  async function lookup() {
    const value = query.trim();

    if (value.length < 2 || value.length > 100 || busy) return;

    setBusy(true);
    setError(false);
    try {
      const result = await api.searchMembers(value);
      setMembers(result.results);
      setMore(result.has_more);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (busy || !identity || !plan) return;

    setBusy(true);
    setError(false);
    try {
      const ends_at = lifetime ? null : new Date(end).toISOString();
      const signature = JSON.stringify([identity, plan, ends_at, reason, grant?.id]);

      if (retry.current?.signature !== signature) {
        retry.current = { signature, id: crypto.randomUUID(), start: new Date().toISOString() };
      }

      const body = {
        plan,
        ends_at,
        starts_at: retry.current.start,
        operation_id: retry.current.id,
        reason,
      };

      if (grant) await api.replaceGrant(grant.id, body);
      else await api.createGrant({ ...body, identity });

      retry.current = undefined;
      done();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  const planOptions = plans
    .filter((item) => item.is_active)
    .map((item) => (
      <option key={item.key} value={item.key}>
        {item.name}
      </option>
    ));
  const memberOptions = members.map((member) => (
    <option key={member.id} value={member.id}>
      {member.name}
    </option>
  ));
  return (
    <form className={styles.form} onSubmit={submit}>
      {grant ? (
        <Text>{grant.member}</Text>
      ) : (
        <>
          <label>
            {t('membershipAdmin.findMember')}
            <Input
              disabled={busy}
              minLength={2}
              maxLength={100}
              value={query}
              onChange={queryChange}
            />
          </label>
          <Button type="button" disabled={busy || query.trim().length < 2} onClick={lookup}>
            {t('membershipAdmin.search')}
          </Button>
          {more && <Text>{t('membershipAdmin.refineSearch')}</Text>}
          <label>
            {t('membershipAdmin.member')}
            <Select disabled={busy} value={identity} required onChange={pickMember}>
              <option value="">{t('membershipAdmin.choose')}</option>
              {memberOptions}
            </Select>
          </label>
        </>
      )}
      <label>
        {t('membershipAdmin.plan')}
        <Select disabled={busy} value={plan} required onChange={pickPlan}>
          <option value="">{t('membershipAdmin.choose')}</option>
          {planOptions}
        </Select>
      </label>
      <label className={styles.check}>
        <Checkbox disabled={busy} checked={lifetime} onChange={toggleLifetime} />
        {t('membershipAdmin.lifetime')}
      </label>
      {!lifetime && (
        <label>
          {t('membershipAdmin.until')}
          <Input disabled={busy} type="datetime-local" required value={end} onChange={setExpiry} />
        </label>
      )}
      <label>
        {t('membershipAdmin.reason')}
        <Input disabled={busy} value={reason} maxLength={1000} onChange={changeReason} />
      </label>
      {error && <Alert>{t('membershipAdmin.saveError')}</Alert>}
      <Button type="submit" variant="primary" disabled={busy}>
        {t(grant ? 'membershipAdmin.replace' : 'membershipAdmin.grant')}
      </Button>
    </form>
  );
}
