import type { ReactNode } from 'react';

import styles from '@/design-system/molecules/records/Table/Table.module.css';

export type TableColumn = { key: string; label: string };
export type TableRow = {
  key: string;
  heading: ReactNode;
  cells: Readonly<Record<string, ReactNode>>;
};

export type TableProps = {
  caption: string;
  columns: readonly TableColumn[];
  rows: readonly TableRow[];
  stickyFirstColumn?: boolean;
};

/** A labeled scroll region containing a semantic table. */
export function Table({ caption, columns, rows, stickyFirstColumn = false }: TableProps) {
  const headings = columns.map((column) => (
    <th key={column.key} scope="col">
      {column.label}
    </th>
  ));
  const body = rows.map((row) => {
    const cells = columns
      .slice(1)
      .map((column) => <td key={column.key}>{row.cells[column.key]}</td>);
    return (
      <tr key={row.key}>
        <th scope="row">{row.heading}</th>
        {cells}
      </tr>
    );
  });
  return (
    <div className={styles.frame} role="region" aria-label={caption} tabIndex={0}>
      <table className={styles.table} data-sticky={stickyFirstColumn}>
        <caption>{caption}</caption>
        <thead>
          <tr>{headings}</tr>
        </thead>
        <tbody>{body}</tbody>
      </table>
    </div>
  );
}
