import React from 'react';
import { useTranslation } from 'react-i18next';
import Label from '../../../UI/Label';
import styles from './AromaListItem.module.css';
import { Aroma } from '../../../../models/aroma/AromaTree';

interface AromaListItemProps {
  aroma: Aroma;
  number: number;
  onClick: () => void;
  className: string;
}

const AromaListItem: React.FC<AromaListItemProps> = ({ aroma, onClick, className, number }) => {
  const { i18n } = useTranslation();
  const color = aroma.getColor();
  const name = aroma.label(i18n.language);
  const labelClasses = [styles.item, className].join(' ');

  return (
    <Label className={labelClasses} backgroundColor={color} onClick={onClick}>
      {number ? `#${number} ` : ''}
      {name}
    </Label>
  );
};

export default AromaListItem;
