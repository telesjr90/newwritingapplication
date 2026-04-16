export class AnalysisError extends Error {
  constructor(
    message: string,
    public details: {
      code?: string;
      severity: 'low' | 'medium' | 'high' | 'critical';
      recoverable: boolean;
      context?: Record<string, any>;
    }
  ) {
    super(message);
    this.name = 'AnalysisError';
  }
}

export class CognitiveAnalysisError extends AnalysisError {
  constructor(
    message: string,
    details: {
      code?: string;
      severity: 'low' | 'medium' | 'high' | 'critical';
      recoverable: boolean;
      analysisType?: 'pattern' | 'bias' | 'heuristic';
      context?: Record<string, any>;
    }
  ) {
    super(message, {
      ...details,
      code: details.code || 'COGNITIVE_ANALYSIS_ERROR'
    });
    this.name = 'CognitiveAnalysisError';
  }
}

export function isCognitiveAnalysisError(error: unknown): error is CognitiveAnalysisError {
  return error instanceof CognitiveAnalysisError;
} 