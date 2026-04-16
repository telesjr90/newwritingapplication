import { DomainNode, DomainPattern } from '@/features/analysis/services/types/domain';

export const analyzeDomainPatterns = (
  domains: DomainNode[]
): DomainPattern[] => {
  const patterns: DomainPattern[] = [];

  // Detect coupling patterns
  domains.forEach(domain => {
    if (domain.metrics.coupling > 0.7) {
      patterns.push({
        id: `high-coupling-${domain.id}`,
        type: 'coupling',
        description: `High coupling detected in domain ${domain.name}`,
        confidence: 0.8,
        affected_domains: [
          domain.id,
          ...domain.relationships.map(r => r.targetId),
        ],
      });
    }
  });

  // Detect complexity patterns
  domains.forEach(domain => {
    if (domain.metrics.complexity > 0.7) {
      patterns.push({
        id: `high-complexity-${domain.id}`,
        type: 'complexity',
        description: `High complexity detected in domain ${domain.name}`,
        confidence: 0.9,
        affected_domains: [domain.id],
      });
    }
  });

  // Detect coverage patterns
  domains.forEach(domain => {
    if (domain.metrics.coverage < 0.3) {
      patterns.push({
        id: `low-coverage-${domain.id}`,
        type: 'coverage',
        description: `Low test coverage detected in domain ${domain.name}`,
        confidence: 0.85,
        affected_domains: [domain.id],
      });
    }
  });

  return patterns;
};
