import React from 'react';
import { StoryPoint } from '@/features/analysis/components/types/narrative-analysis';
import styles from 'NarrativeNode.module.scss';

interface NarrativeNodeProps {
  data: StoryPoint;
  isSelected?: boolean;
  onClick?: () => void;
}

export const NarrativeNode: React.FC<NarrativeNodeProps> = ({
  data,
  isSelected = false,
  onClick,
}) => {
  const { text, type, confidence, metadata, evidence } = data;

  const getTypeColor = () => {
    switch (type) {
      case 'problem':
        return 'var(--error-color)';
      case 'solution':
        return 'var(--success-color)';
      case 'goal':
        return 'var(--primary-color)';
      case 'consequence':
        return 'var(--warning-color)';
      case 'requirement':
        return 'var(--info-color)';
      case 'forewarning':
        return 'var(--warning-color)';
      case 'catalyst':
        return 'var(--accent-color)';
      case 'inhibitor':
        return 'var(--error-color)';
      default:
        return 'var(--text-color)';
    }
  };

  return (
    <div
      className={`${styles.node} ${isSelected ? styles.selected : ''}`}
      onClick={onClick}
      style={{ '--type-color': getTypeColor() } as React.CSSProperties}
    >
      <div className={styles.header}>
        <div className={styles.type}>
          <span className={styles.typeIndicator} />
          <span className={styles.typeLabel}>{type}</span>
        </div>
        <div className={styles.confidence}>{Math.round(confidence * 100)}%</div>
      </div>

      <div className={styles.content}>
        <p className={styles.text}>{text}</p>
        {metadata && (
          <div className={styles.metadata}>
            {Object.entries(metadata).map(([key, value]) => (
              <div key={key} className={styles.metadataItem}>
                <span className={styles.key}>{key}:</span>
                <span className={styles.value}>{value}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {evidence && evidence.length > 0 && (
        <div className={styles.evidence}>
          <h4>Evidence</h4>
          <ul>
            {evidence.map((item, index) => (
              <li key={index} className={styles.evidenceItem}>
                <p>{item.text}</p>
                {item.confidence && (
                  <span className={styles.evidenceConfidence}>
                    {Math.round(item.confidence * 100)}%
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
