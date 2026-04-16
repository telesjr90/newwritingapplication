import React from 'react';
import styles from '@/features/shared/components/layout/AppLayout/AppLayout.module.css';

export interface AppLayoutProps {
  header?: React.ReactNode;
  sidebar?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  header,
  sidebar,
  children,
  footer,
}) => {
  return (
    <div className={styles.container}>
      {header && <header className={styles.header}>{header}</header>}
      <div className={styles.main}>
        {sidebar && <aside className={styles.sidebar}>{sidebar}</aside>}
        <main className={styles.content}>{children}</main>
      </div>
      {footer && <footer className={styles.footer}>{footer}</footer>}
    </div>
  );
};
