import React from 'react';
import styles from './OutlinePanel.module.scss';

interface OutlinePanelProps {
  document: string;
  onClose: () => void;
}

export const OutlinePanel: React.FC<OutlinePanelProps> = ({ document, onClose }) => {
  // Extract headings from the document
  const headings = document
    .split('\n')
    .filter(line => line.startsWith('#'))
    .map(line => ({
      level: line.match(/^#+/)?.[0].length || 1,
      text: line.replace(/^#+\s*/, ''),
    }));

  return (
    <div className={styles.outlinePanel}>
      <div className={styles.header}>
        <h2>Document Outline</h2>
        <button onClick={onClose} className={styles.closeButton} aria-label="Close outline panel">
          ×
        </button>
      </div>
      <div className={styles.content}>
        {headings.length > 0 ? (
          <ul className={styles.headingList}>
            {headings.map((heading, index) => (
              <li
                key={index}
                className={styles.headingItem}
                style={{ paddingLeft: `${(heading.level - 1) * 16}px` }}
              >
                {heading.text}
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.emptyState}>No headings found in the document</div>
        )}
      </div>
    </div>
  );
};

export default OutlinePanel;
