import React from 'react';
import { ErrorInfo } from '@/components/error/types';

interface ErrorDisplayProps {
  error: Error | AnalysisError;
  onRetry?: () => void;
  retryCount?: number;
  maxRetries?: number;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  error,
  onRetry,
  retryCount = 0,
  maxRetries = 3
}) => {
  const isAnalysisError = error instanceof AnalysisError;
  const severity = isAnalysisError ? error.details.severity : 'medium';

  const severityColors = {
    low: 'yellow',
    medium: 'red',
    high: 'red',
    critical: 'red'
  };

  const color = severityColors[severity];

  return (
    <div className={`p-4 bg-${color}-50 border border-${color}-200 rounded-lg`}>
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          <svg 
            className={`h-5 w-5 text-${color}-400`}
            viewBox="0 0 20 20" 
            fill="currentColor"
          >
            <path 
              fillRule="evenodd" 
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" 
              clipRule="evenodd" 
            />
          </svg>
        </div>
        <div className="flex-1">
          <h3 className={`text-sm font-medium text-${color}-800`}>
            Analysis Error
            {isAnalysisError && error.details.code && ` (${error.details.code})`}
          </h3>
          <div className={`mt-1 text-sm text-${color}-700`}>
            {error.message}
          </div>
          {onRetry && retryCount < maxRetries && (
            <button
              onClick={onRetry}
              className={`mt-3 text-sm font-medium text-${color}-600 hover:text-${color}-500`}
            >
              Try Again ({maxRetries - retryCount} attempts remaining)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}; 
