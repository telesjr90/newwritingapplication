import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { BeliefNodeProps } from '../../types';
import styles from './styles.module.scss';

export const BeliefNode: React.FC<BeliefNodeProps> = memo(({ data, selected }) => {
  const { belief } = data;

  const getConfidenceColor = (confidence: number): string => {
    if (confidence >= 0.8) {
      return styles.high;
    }
    if (confidence >= 0.6) {
      return styles.medium;
    }
    return styles.low;
  };

  return (
    <div
      className={`${styles.node} ${styles[belief.type]} ${selected ? styles.selected : ''}`}
      data-testid={`belief-node-${belief.id}`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className={styles.handle}
        data-testid={`belief-node-${belief.id}-target`}
      />

      <div className={styles.content}>
        <div className={styles.header}>
          <span className={styles.type}>{belief.type}</span>
          <span className={`${styles.confidence} ${getConfidenceColor(belief.confidence)}`}>
            {(belief.confidence * 100).toFixed(1)}%
          </span>
        </div>

        <div className={styles.statement}>{belief.statement}</div>

        <div className={styles.metadata}>
          <div className={styles.metric}>
            <span className={styles.label}>Frequency</span>
            <span className={styles.value}>{belief.metadata.frequency}</span>
          </div>
          <div className={styles.metric}>
            <span className={styles.label}>Strength</span>
            <span className={styles.value}>{(belief.metadata.strength * 100).toFixed(1)}%</span>
          </div>
        </div>

        {belief.evidence.length > 0 && (
          <div className={styles.evidence}>
            <div className={styles.evidenceHeader}>Evidence</div>
            <ul className={styles.evidenceList}>
              {belief.evidence.slice(0, 2).map(e => (
                <li
                  key={e.id}
                  className={`${styles.evidenceItem} ${styles[e.type]}`}
                  data-testid={`belief-node-${belief.id}-evidence-${e.id}`}
                >
                  <span className={styles.evidenceType}>{e.type}</span>
                  <span className={styles.evidenceConfidence}>
                    {(e.confidence * 100).toFixed(1)}%
                  </span>
                </li>
              ))}
              {belief.evidence.length > 2 && (
                <li className={styles.moreEvidence}>+{belief.evidence.length - 2} more</li>
              )}
            </ul>
          </div>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className={styles.handle}
        data-testid={`belief-node-${belief.id}-source`}
      />
    </div>
  );
});

BeliefNode.displayName = 'BeliefNode';
