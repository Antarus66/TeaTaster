import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Checkbox, Input, Select, Table, Text } from '@/design-system';
import type {
  InvitationList,
  MembershipAdministrationApi,
  Plan,
} from '@/features/memberships/types/administration.types';
import styles from '@/features/memberships/components/InvitationManagement/InvitationManagement.module.css';

type Props = { api: MembershipAdministrationApi };
export function InvitationManagement({ api }: Props) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'ua' ? 'ua' : i18n.language === 'cs' ? 'cs' : 'en';
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [list, setList] = useState<InvitationList>();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [plan, setPlan] = useState('');
  const [months, setMonths] = useState('6');
  const [lifetime, setLifetime] = useState(false);
  const [note, setNote] = useState('');
  const sequence = useRef(0);
  const retry = useRef<{ signature: string; id: string } | undefined>(undefined);
  const load = useCallback(async () => {
    const request = ++sequence.current;
    setBusy(true);
    try {
      const [data, available] = await Promise.all([
        api.readInvitations(query, page),
        api.readPlans(),
      ]);

      if (request !== sequence.current) return;

      setList(data);
      setPlans(available);
      setError(false);
    } catch {
      if (request === sequence.current) setError(true);
    } finally {
      if (request === sequence.current) setBusy(false);
    }
  }, [api, query, page]);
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
  function updateSearch(e: ChangeEvent<HTMLInputElement>) {
    setQuery(e.currentTarget.value);
    setPage(1);
    setList(undefined);
  }
  function updateEmail(e: ChangeEvent<HTMLInputElement>) {
    setEmail(e.currentTarget.value);
  }
  function updatePlan(e: ChangeEvent<HTMLSelectElement>) {
    setPlan(e.currentTarget.value);
  }
  function updateMonths(e: ChangeEvent<HTMLInputElement>) {
    setMonths(e.currentTarget.value);
  }
  function updateLifetime(e: ChangeEvent<HTMLInputElement>) {
    setLifetime(e.currentTarget.checked);
  }
  function updateNote(e: ChangeEvent<HTMLInputElement>) {
    setNote(e.currentTarget.value);
  }
  function previous() {
    setPage((value) => Math.max(1, value - 1));
  }
  function next() {
    if (list?.next) setPage(list.next);
  }
  async function issue(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (busy) return;

    setBusy(true);
    setError(false);
    setMessage('');
    const request = ++sequence.current;
    try {
      const duration_months = lifetime ? null : Number(months);
      const signature = JSON.stringify([email, plan, duration_months, locale, note]);

      if (retry.current?.signature !== signature) {
        retry.current = { signature, id: crypto.randomUUID() };
      }

      await api.issueInvitation({
        email,
        plan,
        duration_months,
        locale,
        note,
        operation_id: retry.current.id,
      });

      if (request !== sequence.current) return;

      retry.current = undefined;
      setEmail('');
      setNote('');
      setMessage(t('membershipAdmin.invitationCreated'));
      await load();
    } catch {
      if (request === sequence.current) {
        setError(true);
        setBusy(false);
      }
    }
  }
  async function action(id: string, kind: 'revoke' | 'resend') {
    if (busy) return;

    setBusy(true);
    setError(false);
    setMessage('');
    const request = ++sequence.current;
    try {
      if (kind === 'revoke') await api.revokeInvitation(id);
      else await api.resendInvitation(id, { locale });

      if (request !== sequence.current) return;

      setMessage(
        t(
          kind === 'revoke'
            ? 'membershipAdmin.invitationRevoked'
            : 'membershipAdmin.invitationResent',
        ),
      );
      await load();
    } catch {
      if (request === sequence.current) {
        setError(true);
        setBusy(false);
      }
    }
  }
  function revoke(e: React.MouseEvent<HTMLButtonElement>) {
    void action(e.currentTarget.value, 'revoke');
  }
  function resend(e: React.MouseEvent<HTMLButtonElement>) {
    void action(e.currentTarget.value, 'resend');
  }
  const columns = [
    { key: 'email', label: t('membershipAdmin.email') },
    { key: 'plan', label: t('membershipAdmin.plan') },
    { key: 'duration', label: t('membershipAdmin.duration') },
    { key: 'expires', label: t('membershipAdmin.acceptBy') },
    { key: 'status', label: t('membershipAdmin.status') },
    { key: 'actions', label: t('membershipAdmin.actions') },
  ];
  const rows =
    list?.results.map((row) => ({
      key: row.id,
      heading: row.email,
      cells: {
        plan: row.plan,
        duration:
          row.duration_months === null
            ? t('membershipAdmin.lifetime')
            : t('membershipAdmin.months', { count: row.duration_months }),
        expires: new Date(row.expires_at).toLocaleDateString(locale === 'ua' ? 'uk-UA' : locale),
        status: t('membershipAdmin.' + row.status),
        actions:
          row.status === 'pending' ? (
            <>
              <Button
                value={row.id}
                disabled={busy}
                variant="quiet"
                aria-label={`${t('membershipAdmin.resend')} · ${row.email}`}
                onClick={resend}
              >
                {t('membershipAdmin.resend')}
              </Button>
              <Button
                value={row.id}
                disabled={busy}
                variant="quiet"
                aria-label={`${t('membershipAdmin.revoke')} · ${row.email}`}
                onClick={revoke}
              >
                {t('membershipAdmin.revoke')}
              </Button>
            </>
          ) : (
            '—'
          ),
      },
    })) ?? [];
  const options = plans
    .filter((item) => item.is_active)
    .map((item) => (
      <option key={item.key} value={item.key}>
        {item.name}
      </option>
    ));
  return (
    <section className={styles.layout} aria-label={t('membershipAdmin.invitations')}>
      <details>
        <summary>{t('membershipAdmin.newInvitation')}</summary>
        <form className={styles.form} onSubmit={issue}>
          <label>
            {t('membershipAdmin.email')}
            <Input
              disabled={busy}
              type="email"
              required
              maxLength={254}
              value={email}
              onChange={updateEmail}
            />
          </label>
          <label>
            {t('membershipAdmin.plan')}
            <Select disabled={busy} required value={plan} onChange={updatePlan}>
              <option value="">{t('membershipAdmin.choose')}</option>
              {options}
            </Select>
          </label>
          <label className={styles.check}>
            <Checkbox disabled={busy} checked={lifetime} onChange={updateLifetime} />
            {t('membershipAdmin.lifetime')}
          </label>
          {!lifetime && (
            <label>
              {t('membershipAdmin.monthCount')}
              <Input
                disabled={busy}
                type="number"
                min="1"
                max="1200"
                step="1"
                required
                value={months}
                onChange={updateMonths}
              />
            </label>
          )}
          <label>
            {t('membershipAdmin.personalNote')}
            <Input disabled={busy} maxLength={1000} value={note} onChange={updateNote} />
          </label>
          <Text>{t('membershipAdmin.invitationStart')}</Text>
          <Button type="submit" variant="primary" disabled={busy}>
            {t('membershipAdmin.sendInvitation')}
          </Button>
        </form>
      </details>
      <Input
        aria-label={t('membershipAdmin.findInvitation')}
        placeholder={t('membershipAdmin.findInvitation')}
        value={query}
        onChange={updateSearch}
      />
      {error && (
        <Alert>
          {t('membershipAdmin.invitationError')} <Button onClick={load}>{t('ui.retry')}</Button>
        </Alert>
      )}
      {message && <Text role="status">{message}</Text>}
      {busy && <Text role="status">{t('ui.loading')}</Text>}
      {list && (
        <>
          <Table caption={t('membershipAdmin.invitations')} columns={columns} rows={rows} />
          {rows.length === 0 && <Text role="status">{t('membershipAdmin.noInvitations')}</Text>}
          <div className={styles.actions}>
            <Button disabled={busy || page <= 1} onClick={previous}>
              {t('membershipAdmin.previous')}
            </Button>
            <Text>{page}</Text>
            <Button disabled={busy || !list.next} onClick={next}>
              {t('membershipAdmin.next')}
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
