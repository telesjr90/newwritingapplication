import React from 'react';
import { TabPanelProps } from '@/components/panels/components/types';
import styles from 'TabPanel.module.scss';

export const TabPanel: React.FC<TabPanelProps> = ({
  children,
  id,
  'aria-labelledby': ariaLabelledby,
  hidden
}) => {
  return (
    <div
      role="tabpanel"
      id={id}
      aria-labelledby={ariaLabelledby}
      hidden={hidden}
      className={styles.tabPanel}
      tabIndex={0}
    >
      {children}
    </div>
  );
};
