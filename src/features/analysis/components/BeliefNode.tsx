import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Belief } from '@/features/analysis/components/types/belief-system';
import styles from 'BeliefNode.module.scss';

interface BeliefNodeProps {
  data: {
    belief: Belief;
  };
  selected: boolean;
}

const BeliefNode: React.FC<BeliefNodeProps> = memo(({ data, selected }) => {
  const { belief } = data;

  return (
    <div
      className={`${styles.node} ${styles[belief.type]} ${
        selected ? styles.selected : ''
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: 'var(--text-color-secondary)' }}
      />

      <div className={styles.content}>
        <div className={styles.header}>
          <span className={styles.type}>{belief.type}</span>
          <span className={styles.confidence}>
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
            <span className={styles.value}>
              {(belief.metadata.strength * 100).toFixed(1)}%
            </span>
          </div>
        </div>

        {belief.evidence.length > 0 && (
          <div className={styles.evidence}>
            <div className={styles.header}>Evidence</div>
            <ul>
              {belief.evidence.slice(0, 2).map(e => (
                <li
                  key={e.id}
                  className={`${styles.evidenceItem} ${styles[e.type]}`}
                >
                  <span className={styles.type}>{e.type}</span>
                  <span className={styles.confidence}>
                    {(e.confidence * 100).toFixed(1)}%
                  </span>
                </li>
              ))}
              {belief.evidence.length > 2 && (
                <li className={styles.more}>
                  +{belief.evidence.length - 2} more
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: 'var(--text-color-secondary)' }}
      />
    </div>
  );
});

BeliefNode.displayName = 'BeliefNode';

export default BeliefNode;
