import { NLPServiceStatus } from '@/store/types';

export type AnalysisType = 'character' | 'narrative' | 'text';
export type AnalysisStatus = 'pending' | 'in_progress' | 'completed' | 'failed';
export type AnalysisDepth = 'basic' | 'detailed' | 'comprehensive';

export interface AnalysisProgress {
  overall: number;
  stage: 'idle' | 'preparing' | 'processing' | 'completed' | 'error';
  details: string;
}

export interface AnalysisSettings {
  selectedService: string;
  autoAnalyze: boolean;
  analysisDepth: AnalysisDepth;
  includedAnalyses: string[];
}

export interface AnalysisResult {
  id: string;
  type: AnalysisType;
  status: AnalysisStatus;
  findings: Array<{
    aspect: string;
    observation: string;
    evidence: string[];
    confidence: number;
  }>;
  recommendations?: Array<{
    description: string;
    priority: 'low' | 'medium' | 'high';
    impact: string;
    implemented: boolean;
  }>;
  startTime: number;
  endTime?: number;
  duration?: number;
  error?: string;
  metadata: Record<string, any>;
}

export interface AnalysisMetrics {
  totalAnalyses: number;
  analysesByType: Record<AnalysisType, number>;
  completionRate: number;
  averageConfidence: number;
  recommendationImplementationRate: number;
}

export interface AnalysisProgressBarProps {
  progress: AnalysisProgress;
  onCancel?: () => void;
}

export interface AnalysisState {
  currentAnalysis: AnalysisResult | null;
  analyses: Record<string, AnalysisResult>;
  activeAnalyses: string[];
  progress: AnalysisProgress;
  metrics: AnalysisMetrics;
  services: Record<string, NLPServiceStatus>;
  settings: AnalysisSettings;
  error: string | null;
  isAnalyzing: boolean;
}
