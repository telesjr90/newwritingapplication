export enum DomainType {
  CORE = 'core',
  SUPPORTING = 'supporting',
  GENERIC = 'generic',
}

export enum RelationshipType {
  DEPENDS = 'depends',
  SUPPORTS = 'supports',
  CONFLICTS = 'conflicts',
}

export interface DomainMetrics {
  stability: number;
  complexity: number;
  coverage: number;
}

export interface Domain {
  id: string;
  name: string;
  description?: string;
  type: DomainType;
  metrics: DomainMetrics;
  relationships: Array<{
    targetId: string;
    type: RelationshipType;
    strength: number;
  }>;
}

export interface Pattern {
  id: string;
  name: string;
  description: string;
  remediation?: string;
}

export interface DomainAnalysisContainerProps {
  domain: Domain;
  relatedDomains: Domain[];
  historicalMetrics: DomainMetrics[];
  onRefresh: () => void;
  onExport: () => void;
  isLoading?: boolean;
}

export interface DomainAnalysisHeaderProps {
  domain: Domain;
  onRefresh: () => void;
  isLoading?: boolean;
}

export interface DomainAnalysisToolbarProps {
  onTypeFilter: (types: DomainType[]) => void;
  onMetricFilter: (metric: string, min: number, max: number) => void;
  onSearch: (query: string) => void;
  onExport: () => void;
  selectedTypes: DomainType[];
  isLoading?: boolean;
}

export interface DomainRelationshipGraphProps {
  domain: Domain;
  relatedDomains: Domain[];
  onNodeClick?: (domain: Domain) => void;
  width?: number;
  height?: number;
}

export interface DomainMetricsChartProps {
  metrics: DomainMetrics[];
  timeRange: 'day' | 'week' | 'month' | 'year';
  height?: number;
}

export interface DomainPatternListProps {
  positivePatterns: Pattern[];
  negativePatterns: Pattern[];
  className?: string;
}
