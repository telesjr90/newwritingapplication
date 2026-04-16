// Export components from this directory

import type { AnalysisError, AnalysisProgress, AnalysisResults, NLPServiceStatus } from '@/store/types';

export interface AnalysisState {
  currentAnalysis: string | null;
  progress: AnalysisProgress;
  results: Record<string, AnalysisResults>;
  errors: Record<string, AnalysisError>;
  services: Record<string, NLPServiceStatus>;
  settings: AnalysisSettings;
}

export interface AnalysisSettings {
  selectedService: string;
  autoAnalyze: boolean;
  analysisDepth: 'basic' | 'detailed' | 'comprehensive';
  includedAnalyses: AnalysisType[];
}

export type AnalysisType =
  | 'sentiment'
  | 'entities'
  | 'syntax'
  | 'topics'
  | 'readability'
  | 'style';

export interface AnalysisProps {
  content: string;
  onAnalysisComplete?: (results: AnalysisResults) => void;
  onError?: (error: AnalysisError) => void;
  settings?: Partial<AnalysisSettings>;
}

export interface AnalysisPresenterProps extends AnalysisProps {
  progress: AnalysisProgress;
  results: AnalysisResults | null;
  error: AnalysisError | null;
  services: Record<string, NLPServiceStatus>;
  onServiceSelect: (serviceId: string) => void;
  onRetry: () => void;
  onCancel: () => void;
}

export interface AnalysisToolbarProps {
  selectedService: string;
  services: Record<string, NLPServiceStatus>;
  onServiceSelect: (serviceId: string) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
}

export interface AnalysisResultsViewProps {
  results: AnalysisResults;
  type: AnalysisType;
}

export interface AnalysisProgressBarProps {
  progress: AnalysisProgress;
  onCancel?: () => void;
}
