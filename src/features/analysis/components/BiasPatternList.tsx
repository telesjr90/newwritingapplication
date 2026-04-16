import classNames from 'classnames';
import { BiasPattern } from '@/features/analysis/components/types/analysis';
import styles from 'BiasPatternList.module.scss';

interface BiasPatternListProps {
  patterns: BiasPattern[];
  selectedPatternId?: string | null;
  onPatternSelect?: (patternId: string) => void;
  className?: string;
}

export const BiasPatternList = ({
  patterns,
  selectedPatternId,
  onPatternSelect,
  className = '',
}: BiasPatternListProps): JSX.Element => {
  const getBiasImpactClass = (impact: number) => {
    if (impact >= 0.8) {return styles.highImpact;}
    if (impact >= 0.6) {return styles.mediumImpact;}
    return styles.lowImpact;
  };

  const getBiasIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'confirmation':
        return (
          <svg
            className={styles.icon}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
      case 'anchoring':
        return (
          <svg
            className={styles.icon}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        );
      default:
        return (
          <svg
            className={styles.icon}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
    }
  };

  return (
    <div className={classNames(styles.container, className)}>
      <h3 className={styles.title}>Cognitive Bias Patterns</h3>
      {patterns.length === 0 ? (
        <div className={styles.emptyState}>No bias patterns detected</div>
      ) : (
        <div className={styles.patternList}>
          {patterns.map(pattern => (
            <div
              key={pattern.id}
              className={classNames(styles.patternCard, {
                [styles.selected]: selectedPatternId === pattern.id,
              })}
              onClick={() => onPatternSelect?.(pattern.id)}
            >
              <div className={styles.cardContent}>
                <div
                  className={classNames(
                    styles.iconContainer,
                    getBiasImpactClass(pattern.impact)
                  )}
                >
                  {getBiasIcon(pattern.category)}
                </div>
                <div className={styles.contentMain}>
                  <div className={styles.header}>
                    <p className={styles.patternName}>{pattern.name}</p>
                    <span
                      className={classNames(
                        styles.category,
                        getBiasImpactClass(pattern.impact)
                      )}
                    >
                      {pattern.category}
                    </span>
                  </div>
                  <p className={styles.description}>{pattern.description}</p>
                  <div className={styles.strategiesSection}>
                    <h4 className={styles.strategiesTitle}>
                      Mitigation Strategies:
                    </h4>
                    <ul className={styles.strategiesList}>
                      {pattern.mitigationStrategies.map(
                        (strategy: string, index: number) => (
                          <li key={index}>{strategy}</li>
                        )
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
