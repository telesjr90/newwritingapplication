import React from 'react';
import styles from 'Tab.module.scss';

interface TabProps {
  id: string;
  label: string;
  selected: boolean;
  onClick: () => void;
}

export const Tab: React.FC<TabProps> = ({ id, label, selected, onClick }) => {
  return (
    <button
      role="tab"
      aria-selected={selected}
      aria-controls={`${id}-panel`}
      id={`${id}-tab`}
      className={`${styles.tab} ${selected ? styles.selected : ''}`}
      onClick={onClick}
    >
      {label}
    </button>
  );
};
