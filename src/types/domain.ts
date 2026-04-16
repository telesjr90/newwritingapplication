export const DomainType = {
  CORE: 'core',
  SUPPORTING: 'supporting',
  GENERIC: 'generic'
} as const;

export type DomainType = typeof DomainType[keyof typeof DomainType];

export const RelationshipType = {
  DEPENDS: 'depends',
  SUPPORTS: 'supports',
  CONFLICTS: 'conflicts'
} as const;

export type RelationshipType = typeof RelationshipType[keyof typeof RelationshipType];

export interface DomainNode {
  id: string;
  name: string;
  type: DomainType;
  metrics: DomainMetrics;
  relationships: DomainRelationship[];
}

export interface DomainMetrics {
  stability: number;
  complexity: number;
  coverage: number;
}

export interface DomainRelationship {
  targetId: string;
  type: RelationshipType;
  strength: number;
}

export interface DomainPattern {
  id: string;
  name: string;
  description: string;
  domains: DomainNode[];
  type: 'architectural' | 'design' | 'anti-pattern';
  confidence: number;
}

export interface DomainUpdate extends Partial<Domain> {
  name: string;
  metrics: DomainMetrics;
}

export interface MetricRange {
  min?: number;
  max?: number;
}

export interface DomainQueryFilters {
  type?: DomainType[];
  metrics?: {
    stability?: MetricRange;
    complexity?: MetricRange;
    coverage?: MetricRange;
  };
}

export interface DomainAnalysisResult {
  domain: Domain;
  dependencies: Domain[];
  supporters: Domain[];
  conflicts: Domain[];
  metrics: {
    overall: number;
    dependencyComplexity: number;
    supportStrength: number;
    conflictImpact: number;
  };
}

export interface Domain extends DomainNode {
  description?: string;
} 