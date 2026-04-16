import {
  BeliefEdge,
  BeliefNode,
  DomainNode,
  DomainPattern,
  ProcessEdge,
  ProcessNode,
} from '@/features/analysis/types/domain';

/**
 * Base props interface for all analysis components
 */
export interface BaseAnalysisProps {
  /** Loading state indicator */
  isLoading?: boolean;
  /** Error state */
  error?: Error | null;
  /** Selected domain ID */
  selectedDomainId: string | null;
}

/**
 * Props for the BeliefGraph component
 */
export interface BeliefGraphProps extends BaseAnalysisProps {
  /** List of belief nodes to display */
  beliefs: BeliefNode[];
  /** List of edges between belief nodes */
  beliefEdges: BeliefEdge[];
}

/**
 * Props for the ProcessGraph component
 */
export interface ProcessGraphProps extends BaseAnalysisProps {
  /** List of process nodes to display */
  processes: ProcessNode[];
  /** List of edges between process nodes */
  processEdges: ProcessEdge[];
}

/**
 * Props for the BiasPatternList component
 */
export interface BiasPatternListProps extends BaseAnalysisProps {
  /** List of domains to analyze for bias patterns */
  domains: DomainNode[];
}

/**
 * Props for the PatternList component
 */
export interface PatternListProps extends BaseAnalysisProps {
  /** List of domain patterns to display */
  patterns: DomainPattern[];
  /** Currently selected pattern ID */
  selectedPatternId: string | null;
  /** Callback when a pattern is selected */
  onPatternSelect: (patternId: string) => void;
}

/**
 * Props for the MetricsDisplay component
 */
export interface MetricsDisplayProps extends BaseAnalysisProps {
  /** List of domains to display metrics for */
  domains: DomainNode[];
}

/**
 * Props for the CognitiveMetrics component
 */
export interface CognitiveMetricsProps extends BaseAnalysisProps {
  /** List of domains to analyze */
  domains: DomainNode[];
  /** List of processes to analyze */
  processes: ProcessNode[];
  /** List of beliefs to analyze */
  beliefs: BeliefNode[];
}
