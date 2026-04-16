import { PatternListProps } from '@/features/analysis/types/props';
import styles from '@/features/analysis/components/patterns/PatternList.module.css';

export const PatternList = ({
  patterns,
  selectedPatternId,
  selectedDomainId,
  onPatternSelect,
  isLoading,
  error,
}: PatternListProps): JSX.Element => {
  if (isLoading) {
    return (
      <div className={styles['pattern-list']}>
        <h3>Domain Patterns</h3>
        <div className={styles.loading}>Loading patterns...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles['pattern-list']}>
        <h3>Domain Patterns</h3>
        <div className={styles.error}>Error: {error.message}</div>
      </div>
    );
  }

  return (
    <div className={styles['pattern-list']}>
      <h3>Domain Patterns</h3>
      {patterns.length === 0 ? (
        <div className={styles['no-patterns']}>No patterns detected</div>
      ) : (
        <div className={styles['pattern-items']}>
          {patterns.map(pattern => (
            <div
              key={pattern.id}
              className={`${styles['pattern-item']} ${
                pattern.id === selectedPatternId ? styles.selected : ''
              } ${
                pattern.affected_domains.includes(selectedDomainId || '')
                  ? styles.highlighted
                  : ''
              }`}
              onClick={() => onPatternSelect(pattern.id)}
            >
              <div className={styles['pattern-header']}>
                <span className={styles['pattern-type']}>{pattern.type}</span>
                <span className={styles['pattern-confidence']}>
                  {Math.round(pattern.confidence * 100)}%
                </span>
              </div>
              <p className={styles['pattern-description']}>
                {pattern.description}
              </p>
              <div className={styles['pattern-affected']}>
                <span>Affected Domains:</span>
                <ul>
                  {pattern.affected_domains.map(domainId => (
                    <li key={domainId}>{domainId}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
