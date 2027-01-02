import { Button, Table, Text } from '@/design-system';

export type GrantRow = {
  id: string;
  member: string;
  plan: string;
  until: string;
  status: string;
  canRevoke: boolean;
};
export type GrantsTableProps = {
  caption: string;
  headings: readonly [string, string, string, string, string];
  rows: readonly GrantRow[];
  revokeLabel: string;
  emptyLabel: string;
  revoke: (id: string) => void;
  replaceLabel?: string;
  replace?: (id: string) => void;
};
export function GrantsTable({
  caption,
  headings,
  rows,
  revokeLabel,
  emptyLabel,
  revoke,
  replaceLabel,
  replace,
}: GrantsTableProps) {
  const columns = ['member', 'plan', 'until', 'status', 'action'].map((key, i) => ({
    key,
    label: headings[i],
  }));
  function revokeGrant(event: React.MouseEvent<HTMLButtonElement>) {
    revoke(event.currentTarget.value);
  }
  function replaceGrant(event: React.MouseEvent<HTMLButtonElement>) {
    replace?.(event.currentTarget.value);
  }
  const tableRows = rows.map((row) => ({
    key: row.id,
    heading: row.member,
    cells: {
      plan: row.plan,
      until: row.until,
      status: row.status,
      action: row.canRevoke ? (
        <>
          {replace && replaceLabel && (
            <Button
              variant="quiet"
              value={row.id}
              aria-label={`${replaceLabel} · ${row.member}`}
              onClick={replaceGrant}
            >
              {replaceLabel}
            </Button>
          )}
          <Button
            variant="quiet"
            value={row.id}
            aria-label={`${revokeLabel} · ${row.member}`}
            onClick={revokeGrant}
          >
            {revokeLabel}
          </Button>
        </>
      ) : (
        '—'
      ),
    },
  }));
  return (
    <>
      <Table caption={caption} columns={columns} rows={tableRows} />
      {rows.length === 0 && <Text role="status">{emptyLabel}</Text>}
    </>
  );
}
