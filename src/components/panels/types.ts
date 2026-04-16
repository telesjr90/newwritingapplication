import { AnalysisResult, TextAnalysisMetrics } from '@/components/panels/types';

export interface PanelProps {
  isOpen: boolean;
  onClose?: () => void;
  className?: string;
}

export interface AnalysisPanelProps extends PanelProps {
  content?: string;
  onAnalysisComplete?: (analysis: AnalysisResult) => void;
  metrics?: TextAnalysisMetrics;
  loading?: boolean;
}

export interface TabProps {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  'aria-controls': string;
  id: string;
}

export interface TabPanelProps {
  id: string;
  'aria-labelledby': string;
  hidden?: boolean;
  children: React.ReactNode;
}

export interface MetricCardProps {
  value: number | string;
  label: string;
  trend?: number;
  icon?: React.ReactNode;
}

export interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
}

export interface NetworkGraphProps {
  nodes: Array<{
    id: string;
    label: string;
    type: string;
  }>;
  edges: Array<{
    source: string;
    target: string;
    type: string;
    strength: number;
  }>;
  width?: number;
  height?: number;
}

export interface PlotTimelineProps {
  events: Array<{
    id: string;
    title: string;
    description: string;
    timestamp: number;
    type: 'major' | 'minor';
  }>;
  width?: number;
  height?: number;
}
