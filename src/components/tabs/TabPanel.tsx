import React from 'react';
import styles from 'TabPanel.module.scss';

interface TabPanelProps {
  id: string;
  selected: boolean;
  children: React.ReactNode;
}

export const TabPanel: React.FC<TabPanelProps> = ({ id, selected, children }) => {
  if (!selected) {return null;}

  return (
    <div
      role="tabpanel"
      id={`${id}-panel`}
      aria-labelledby={`${id}-tab`}
      className={styles.tabPanel}
    >
      {children}
    </div>
  );
};
