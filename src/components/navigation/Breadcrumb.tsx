import { NavigateNext } from '@mui/icons-material';
import { Tooltip } from '@mui/material';
import React from 'react';
import styles from 'Breadcrumb.module.scss';

export interface BreadcrumbItem {
  label: string;
  path?: string;
  tooltip?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  onNavigate?: (path: string) => void;
  className?: string;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({
  items,
  onNavigate,
  className = '',
}) => {
  if (!items.length) {return null;}

  const handleClick = (path?: string) => {
    if (path && onNavigate) {
      onNavigate(path);
    }
  };

  return (
    <nav className={`${styles.breadcrumb} ${className}`} aria-label="Breadcrumb">
      <ol>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const content = (
            <li
              key={`${item.label}-${index}`}
              className={styles.item}
            >
              <span
                className={styles.itemContent}
                {...(item.path && {
                  onClick: () => handleClick(item.path),
                  role: 'button',
                  tabIndex: 0,
                  onKeyDown: (e: React.KeyboardEvent) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleClick(item.path);
                    }
                  },
                })}
                aria-current={isLast ? 'page' : undefined}
              >
                {item.label}
              </span>
              {!isLast && (
                <NavigateNext
                  className={styles.separator}
                  aria-hidden="true"
                />
              )}
            </li>
          );

          return item.tooltip ? (
            <Tooltip key={`${item.label}-${index}`} title={item.tooltip}>
              {content}
            </Tooltip>
          ) : (
            content
          );
        })}
      </ol>
    </nav>
  );
};
