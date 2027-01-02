import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Checkbox, Input, Select, Text } from '@/design-system';
import type {
  MembershipAdministrationApi,
  Plan,
} from '@/features/memberships/types/administration.types';
import styles from '@/features/memberships/components/PlanEditor/PlanEditor.module.css';

type Props = { api: MembershipAdministrationApi; plans: readonly Plan[]; refreshed: () => void };
export function PlanEditor({ api, plans, refreshed }: Props) {
  const { t } = useTranslation();
  const [key, setKey] = useState('');
  const [name, setName] = useState('');
  const [priority, setPriority] = useState('');
  const [active, setActive] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  function select(event: ChangeEvent<HTMLSelectElement>) {
    const selected = plans.find((plan) => plan.key === event.currentTarget.value);
    setKey(selected?.key ?? '');
    setName(selected?.name ?? '');
    setPriority(selected ? String(selected.priority) : '');
    setActive(selected?.is_active ?? true);
    setError(false);
  }
  function updateName(event: ChangeEvent<HTMLInputElement>) {
    setName(event.currentTarget.value);
  }
  function updatePriority(event: ChangeEvent<HTMLInputElement>) {
    setPriority(event.currentTarget.value);
  }
  function updateKey(event: ChangeEvent<HTMLInputElement>) {
    setKey(event.currentTarget.value);
  }
  function updateActive(event: ChangeEvent<HTMLInputElement>) {
    setActive(event.currentTarget.checked);
  }
  const [mode, setMode] = useState<'new' | 'edit'>('new');
  function changeMode(event: ChangeEvent<HTMLSelectElement>) {
    setMode(event.currentTarget.value === 'edit' ? 'edit' : 'new');
    setKey('');
    setName('');
    setPriority('');
    setActive(true);
    setError(false);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (busy) return;

    setBusy(true);
    setError(false);
    try {
      const data = { name, priority: Number(priority), is_active: active };

      if (mode === 'new') await api.createPlan({ ...data, key, benefits: [] });
      else await api.updatePlan(key, data);

      refreshed();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  const options = plans.map((plan) => (
    <option key={plan.key} value={plan.key}>
      {plan.name}
    </option>
  ));
  return (
    <details>
      <summary>{t('membershipAdmin.managePlans')}</summary>
      <form className={styles.form} onSubmit={submit}>
        <label>
          {t('membershipAdmin.operation')}
          <Select value={mode} onChange={changeMode}>
            <option value="new">{t('membershipAdmin.newPlan')}</option>
            <option value="edit">{t('membershipAdmin.editPlan')}</option>
          </Select>
        </label>
        {mode === 'new' ? (
          <label>
            {t('membershipAdmin.planKey')}
            <Input
              required
              pattern="[A-Za-z0-9_-]+"
              maxLength={50}
              value={key}
              onChange={updateKey}
            />
          </label>
        ) : (
          <label>
            {t('membershipAdmin.plan')}
            <Select required value={key} onChange={select}>
              <option value="">{t('membershipAdmin.choose')}</option>
              {options}
            </Select>
          </label>
        )}
        <label>
          {t('membershipAdmin.name')}
          <Input required maxLength={100} value={name} onChange={updateName} />
        </label>
        <label>
          {t('membershipAdmin.priority')}
          <Input
            type="number"
            min="0"
            step="1"
            required
            value={priority}
            onChange={updatePriority}
          />
        </label>
        <label className={styles.check}>
          <Checkbox checked={active} onChange={updateActive} />
          {t('membershipAdmin.available')}
        </label>
        {error && <Alert>{t('membershipAdmin.saveError')}</Alert>}
        <Button type="submit" variant="primary" disabled={busy}>
          {t('membershipAdmin.save')}
        </Button>
        <Text>{t('membershipAdmin.benefitsInMatrix')}</Text>
      </form>
    </details>
  );
}
