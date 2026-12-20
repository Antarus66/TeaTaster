import React from 'react';
import styles from './Label.module.css';

interface AromaListItemProps {
  children?: React.ReactNode;
  backgroundColor?: string;
  onClick: () => void;
  className?: string;
}

const Label: React.FC<AromaListItemProps> = ({
  backgroundColor = 'lightgray',
  onClick,
  className,
  children,
}) => (
  <button
    type="button"
    className={`${styles.item} ${className}`}
    style={{ backgroundColor }}
    onClick={onClick}
  >
    {children}
  </button>
);

export default Label;
