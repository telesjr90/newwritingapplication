import { BiasPattern } from '@/features/analysis/types/domain';
import { BiasPatternListProps } from '@/features/analysis/types/props';
import { useEffect, useState } from 'react';
import styles from '@/features/analysis/components/patterns/BiasPatternList.module.css';

export const BiasPatternList = ({
  domains,
  selectedDomainId,
  isLoading,
  error,
}: BiasPatternListProps): JSX.Element => {
  const [biasPatterns, setBiasPatterns] = useState<BiasPattern[]>([]);

  useEffect(() => {
    // Analyze domains for bias patterns
    const patterns: BiasPattern[] = [];

    // Check for domain size bias
    const avgComplexity =
      domains.reduce((sum, d) => sum + d.attributes.complexity, 0) /
      domains.length;
    domains.forEach(domain => {
      if (domain.attributes.complexity > avgComplexity * 2) {
        patterns.push({
          id: `size-bias-${domain.id}`,
          type: 'size-bias',
          description: `Domain ${domain.name} is significantly larger than others, potentially indicating responsibility bias`,
          severity: 0.8,
          affected_domains: [domain.id],
        });
      }
    });

    // Check for coupling bias
    domains.forEach(domain => {
      const couplingCount = domain.relationships.length;
      if (couplingCount > domains.length / 2) {
        patterns.push({
          id: `coupling-bias-${domain.id}`,
          type: 'coupling-bias',
          description: `Domain ${domain.name} is coupled with too many other domains, suggesting potential architectural bias`,
          severity: 0.7,
          affected_domains: [
            domain.id,
            ...domain.relationships.map(r => r.targetId),
          ],
        });
      }
    });

    setBiasPatterns(patterns);
  }, [domains]);

  if (isLoading) {
    return (
      <div className={styles['bias-pattern-list']}>
        <h3>Bias Patterns</h3>
        <div className={styles.loading}>Analyzing bias patterns...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles['bias-pattern-list']}>
        <h3>Bias Patterns</h3>
        <div className={styles.error}>Error: {error.message}</div>
      </div>
    );
  }

  return (
    <div className={styles['bias-pattern-list']}>
      <h3>Bias Patterns</h3>
      {biasPatterns.length === 0 ? (
        <div className={styles['no-patterns']}>No bias patterns detected</div>
      ) : (
        <div className={styles['bias-items']}>
          {biasPatterns.map(pattern => (
            <div
              key={pattern.id}
              className={`${styles['bias-item']} ${
                pattern.affected_domains.includes(selectedDomainId || '')
                  ? styles.highlighted
                  : ''
              }`}
            >
              <div className={styles['bias-header']}>
                <span className={styles['bias-type']}>{pattern.type}</span>
                <span className={styles['bias-severity']}>
                  Severity: {Math.round(pattern.severity * 100)}%
                </span>
              </div>
              <p className={styles['bias-description']}>
                {pattern.description}
              </p>
              <div className={styles['bias-affected']}>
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
