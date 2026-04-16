import { ReactNode } from 'react';
import { 
  CognitivePattern, 
  CognitiveMetrics, 
  ThoughtProcess,
  CognitiveAnalysis
} from '@/types/cognitive';
import { PerformanceMetric, PerformanceSnapshot } from '@/types/performance';

export interface BiasPatternListProps {
  patterns: CognitivePattern[];
  onPatternClick?: (pattern: CognitivePattern) => void;
  showConfidence?: boolean;
  showExamples?: boolean;
  className?: string;
}

export interface CognitiveMetricsProps {
  metrics: CognitiveMetrics;
  showDescriptions?: boolean;
  onMetricClick?: (metricName: keyof CognitiveMetrics) => void;
  className?: string;
}

export interface ProcessGraphProps {
  processes: ThoughtProcess[];
  width?: number;
  height?: number;
  onNodeClick?: (process: ThoughtProcess) => void;
  onLinkClick?: (connection: ThoughtConnection) => void;
  highlightedNodes?: string[];
  className?: string;
}

export interface PerformanceDashboardProps {
  metrics: PerformanceSnapshot;
  config?: MonitoringConfig;
  onConfigChange?: (config: MonitoringConfig) => void;
  className?: string;
}

export interface AnalysisViewProps {
  initialData?: CognitiveAnalysis;
  onAnalysisComplete?: (analysis: CognitiveAnalysis) => void;
  showPerformanceMetrics?: boolean;
  children?: ReactNode;
}

export interface ErrorBoundaryProps {
  fallback?: ReactNode;
  onError?: (error: Error) => void;
  children: ReactNode;
}

export interface LoaderProps {
  size?: 'small' | 'medium' | 'large';
  message?: string;
  className?: string;
} 