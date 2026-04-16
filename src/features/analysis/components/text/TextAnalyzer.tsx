import { Skeleton } from '@/design-system/atoms/Skeleton/Skeleton';
import { Badge } from '@/features/analysis/components/text/design-system/Badge';
import { Card } from '@/features/analysis/components/text/design-system/Card';
import { ErrorBoundary } from '@/features/analysis/components/text/ErrorBoundary';
import { useTextAnalysis } from '@/features/analysis/components/text/hooks/useTextAnalysis';
import { TextAnalysisMetrics } from '@/features/analysis/components/text/types/text-analysis';
import React, { useMemo } from 'react';

interface TextAnalyzerProps {
  documentId: string;
  content: string;
  className?: string;
}

interface MetricCardProps {
  label: string;
  value: number;
  description?: string;
  status?: 'success' | 'warning' | 'error' | 'info';
  dataTestId?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  description,
  status = 'info',
  dataTestId,
}) => (
  <Card className="p-4">
    <div className="flex items-center justify-between mb-2">
      <h3 className="text-sm font-medium text-gray-700">{label}</h3>
      <Badge status={status} size="small">
        {Math.round(value * 100)}%
      </Badge>
    </div>
    {description && <p className="text-xs text-gray-500">{description}</p>}
  </Card>
);

const getMetricStatus = (value: number): 'success' | 'warning' | 'error' | 'info' => {
  if (value >= 0.8) {
    return 'success';
  }
  if (value >= 0.6) {
    return 'info';
  }
  if (value >= 0.4) {
    return 'warning';
  }
  return 'error';
};

const getMetricDescription = (metric: keyof TextAnalysisMetrics, value: number): string => {
  const descriptions: Record<keyof TextAnalysisMetrics, string> = {
    readability:
      value >= 0.8
        ? 'Very easy to read and understand'
        : value >= 0.6
        ? 'Generally clear and readable'
        : value >= 0.4
        ? 'May be challenging for some readers'
        : 'Could be difficult to understand',
    engagement:
      value >= 0.8
        ? 'Highly engaging content'
        : value >= 0.6
        ? 'Moderately engaging'
        : value >= 0.4
        ? 'Could be more engaging'
        : 'May struggle to maintain reader interest',
    clarity:
      value >= 0.8
        ? 'Very clear and well-expressed'
        : value >= 0.6
        ? 'Generally clear'
        : value >= 0.4
        ? 'Could be clearer'
        : 'Needs clarification',
    coherence:
      value >= 0.8
        ? 'Well-structured and coherent'
        : value >= 0.6
        ? 'Generally well-organized'
        : value >= 0.4
        ? 'Structure could be improved'
        : 'Needs better organization',
    paragraphCount: 'Number of paragraphs in the text',
    averageWordLength: 'Average length of words used',
    averageSentenceLength: 'Average length of sentences',
    readabilityScore: 'Overall readability score',
  };

  return descriptions[metric] || '';
};

export const TextAnalyzer: React.FC<TextAnalyzerProps> = ({
  documentId,
  content,
  className = '',
}) => {
  const { textAnalysis, status, error, analyzeText } = useTextAnalysis();

  // Trigger analysis when content changes
  React.useEffect(() => {
    if (content) {
      analyzeText(content, {
        includeStyleMetrics: true,
        includeReadability: true,
        includeToneAnalysis: true,
        includePacing: true,
        includeGenre: true,
        includeWritingStyle: true,
        minConfidence: 0.5,
      });
    }
  }, [content, analyzeText]);

  const metrics = useMemo(() => {
    if (!textAnalysis) {
      return null;
    }

    return {
      readability: textAnalysis.metrics.readability,
      engagement: textAnalysis.metrics.sentiment,
      clarity: 1 - textAnalysis.metrics.complexity,
      coherence:
        textAnalysis.metrics.paragraphCount > 0
          ? Math.min(1, 1 / Math.log(textAnalysis.metrics.paragraphCount))
          : 0,
    };
  }, [textAnalysis]);

  if (status === 'loading') {
    return (
      <Card className={`p-4 ${className}`}>
        <div className="space-y-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={`p-4 ${className}`}>
        <div className="text-red-500" role="alert">
          Failed to analyze text: {error}
        </div>
      </Card>
    );
  }

  if (!metrics) {
    return (
      <Card className={`p-4 ${className}`}>
        <div className="text-gray-500 text-center">
          <p>No analysis available.</p>
          <p className="text-sm mt-2">Add content to see text analysis results.</p>
        </div>
      </Card>
    );
  }

  return (
    <ErrorBoundary fallback={<div className="text-red-500">Failed to render text analysis</div>}>
      <div className={`space-y-4 ${className}`} data-testid="text-analyzer-dashboard">
        {(Object.entries(metrics) as [keyof TextAnalysisMetrics, number][]).map(
          ([metric, value]) => (
            <MetricCard
              key={metric}
              label={metric.charAt(0).toUpperCase() + metric.slice(1)}
              value={value}
              status={getMetricStatus(value)}
              description={getMetricDescription(metric, value)}
              data-testid={`metric-${metric}`}
            />
          )
        )}

        {textAnalysis?.entities.length > 0 && (
          <Card className="p-4">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Key Entities</h3>
            <div className="flex flex-wrap gap-2">
              {textAnalysis.entities.map((entity, index) => (
                <Badge key={`${entity.name}-${index}`} status="info" size="small">
                  {entity.name} ({entity.mentions})
                </Badge>
              ))}
            </div>
          </Card>
        )}

        <div className="text-xs text-gray-500">
          <p>
            Analysis is updated automatically as you type. Metrics are calculated based on various
            factors including readability, sentiment, complexity, and structure.
          </p>
        </div>
      </div>
    </ErrorBoundary>
  );
};

TextAnalyzer.displayName = 'TextAnalyzer';
