import type { ChangeEvent } from 'react';
import { Button, Checkbox, SearchableSelect, Table, Text } from '@/design-system';
import styles from '@/features/memberships/components/PlanMatrix/PlanMatrix.module.css';

export type PlanMatrixProps = {
  caption: string;
  featureLabel: string;
  searchLabel: string;
  saveLabel: string;
  discardLabel: string;
  emptyLabel: string;
  query: string;
  plans: readonly { key: string; label: string }[];
  features: readonly { key: string; label: string; enabled: Readonly<Record<string, boolean>> }[];
  dirty: boolean;
  busy: boolean;
  message?: string;
  search: (value: string) => void;
  change: (feature: string, plan: string, checked: boolean) => void;
  save: () => void;
  discard: () => void;
};

export function PlanMatrix(props: PlanMatrixProps) {
  const options = props.features.map((feature) => feature.label);
  const columns = [{ key: 'feature', label: props.featureLabel }, ...props.plans];
  function updateBenefit(event: ChangeEvent<HTMLInputElement>) {
    const { feature, plan } = event.currentTarget.dataset;

    if (feature && plan) props.change(feature, plan, event.currentTarget.checked);
  }
  const rows = props.features
    .filter((feature) => !props.query || feature.label === props.query)
    .map((feature) => ({
      key: feature.key,
      heading: feature.label,
      cells: Object.fromEntries(
        props.plans.map((plan) => [
          plan.key,
          <label className={styles.target} key={plan.key}>
            <Checkbox
              aria-label={`${feature.label} · ${plan.label}`}
              data-feature={feature.key}
              data-plan={plan.key}
              checked={feature.enabled[plan.key] ?? false}
              disabled={props.busy}
              onChange={updateBenefit}
            />
          </label>,
        ]),
      ),
    }));
  return (
    <section className={styles.matrix} aria-label={props.caption}>
      <SearchableSelect
        label={props.searchLabel}
        options={options}
        emptyLabel={props.emptyLabel}
        value={props.query}
        onChange={props.search}
      />
      <Table caption={props.caption} columns={columns} rows={rows} stickyFirstColumn />
      {rows.length === 0 && <Text role="status">{props.emptyLabel}</Text>}
      <div className={styles.actions}>
        <Button variant="primary" disabled={!props.dirty || props.busy} onClick={props.save}>
          {props.saveLabel}
        </Button>
        <Button variant="quiet" disabled={!props.dirty || props.busy} onClick={props.discard}>
          {props.discardLabel}
        </Button>
      </div>
      {props.message && <Text role="status">{props.message}</Text>}
    </section>
  );
}
