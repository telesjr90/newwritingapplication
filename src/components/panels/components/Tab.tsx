import clsx from 'clsx';
import React from 'react';
import { TabProps } from '@/components/panels/components/types';
import styles from 'Tab.module.scss';

export const Tab: React.FC<TabProps> = ({
  active,
  onClick,
  children,
  'aria-controls': ariaControls,
  id
}) => {
  return (
    <button
      role="tab"
      aria-selected={active}
      aria-controls={ariaControls}
      id={id}
      className={clsx(styles.tab, {
        [styles.active]: active
      })}
      onClick={onClick}
      tabIndex={active ? 0 : -1}
    >
      {children}
    </button>
  );
};
