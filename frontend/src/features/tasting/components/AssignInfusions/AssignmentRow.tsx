import { useTranslation } from 'react-i18next';

import { CheckboxCell, IconButton } from '@/design-system';
import type { Aroma } from '@/shared/models/wheel';

import styles from '@/features/tasting/components/AssignInfusions/AssignInfusions.module.css';

type RowProps = {
  aroma: Aroma;
  numbers: number[];
  assigned: number[];
  guidance: string;
  toggle: (id: string, number: number) => void;
  registerButton: (button: HTMLButtonElement | null) => void;
  onRemove: () => void;
};

export function AssignmentRow({
  aroma,
  numbers,
  assigned,
  guidance,
  toggle,
  registerButton,
  onRemove,
}: RowProps) {
  const { t, i18n } = useTranslation();
  const label = aroma.label(i18n.language);

  const cells = numbers.map((n) => {
    const toggleCell = () => toggle(aroma.id, n);

    return (
      <td key={n}>
        <CheckboxCell
          aria-label={label + ' ' + n}
          checked={assigned.includes(n)}
          onChange={toggleCell}
        />
      </td>
    );
  });

  return (
    <tr>
      <th scope="row" aria-describedby={assigned.length ? undefined : guidance}>
        <span className={styles.name}>
          <span
            aria-hidden
            className={styles.swatch}
            style={{ backgroundColor: aroma.getColor() }}
          />
          {label}
        </span>
      </th>
      {cells}
      <td>
        <IconButton
          glyph="Trash2"
          compact
          ref={registerButton}
          aria-label={t('ui.removeFromInfusions', { label })}
          onClick={onRemove}
        />
      </td>
    </tr>
  );
}
